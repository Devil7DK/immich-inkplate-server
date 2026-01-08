import {
  AssetMediaSize,
  AssetTypeEnum,
  getAlbumInfo,
  viewAsset,
} from '@immich/sdk';
import { Router } from 'express';
import { xxhash64 } from 'hash-wasm';

import { Device, DeviceLog } from '../entities';
import { logger } from '../logger';
import { calculateTimeout, getImmichOpts, processImage } from '../utils';

export const Pictures = Router();

Pictures.use(async (req, res, next) => {
  if (!req.path.endsWith('.bmp')) {
    next();
    return;
  }

  let deviceId = req.headers['x-device-id'];

  if (!deviceId) {
    deviceId = req.query.deviceId as string;
  }

  if (!deviceId || Array.isArray(deviceId)) {
    return res.status(403).json({ error: 'Unauthorized!' });
  }

  const device = await req.orm.em.findOne(
    Device,
    {
      deviceIdentifier: deviceId,
    },
    {
      populate: ['user.id'],
    },
  );

  if (!device) {
    return res.status(403).json({ error: 'Unauthorized device!' });
  }

  req.device = device;

  const voltage = req.query.voltage;

  if (voltage) {
    const voltage = parseFloat(req.query.voltage as string);

    if (!isNaN(voltage)) {
      req.orm.em.create(DeviceLog, {
        device,
        voltage,
      });

      await req.orm.em.flush();
    }
  }

  next();
});

Pictures.get('/next.bmp', async (req, res) => {
  const device = req.device!;

  try {
    const immichOpts = getImmichOpts(device);

    const album = await getAlbumInfo({ id: device.albumId }, immichOpts);

    const assets = album.assets
      .filter((asset) => asset.type === AssetTypeEnum.Image)
      .map((asset) => asset.id);

    if (assets.length === 0) {
      return res.status(404).json({ error: 'No image assets in album' });
    }

    if (device.albumOrder === 'asc') {
      assets.reverse();
    }

    const albumChecksum = await xxhash64(assets.join(','));

    if (device.lastAssetId) {
      if (
        device.albumAssetsChecksum !== albumChecksum ||
        !assets.includes(device.lastAssetId) ||
        assets.findIndex((id) => id === device.lastAssetId) ===
          assets.length - 1
      ) {
        req.orm.em.assign(device, { lastAssetId: null });
        await req.orm.em.flush();
      }
    }

    const assetId =
      assets.find(
        (_, index, arr) => index && arr[index - 1] === device.lastAssetId,
      ) ?? assets[0]!;

    const assetData = await viewAsset(
      {
        id: assetId,
        size: AssetMediaSize.Preview,
      },
      immichOpts,
    );

    const bmpBuffer = await processImage(await assetData.arrayBuffer());

    if (device.deviceSleepTimeout) {
      res.setHeader('X-Sleep-Seconds', calculateTimeout(device));
    }

    res.setHeader('Content-Type', 'image/bmp');
    res.send(bmpBuffer);

    req.orm.em.assign(device, {
      lastAssetId: assetId,
      albumAssetsChecksum: albumChecksum,
    });
    await req.orm.em.flush();

    const userId = device.user?.id;

    if (userId) {
      req.io
        .to(`user-${userId}`)
        .emit('current-asset', { deviceId: device.id, assetId });
    }
  } catch (err) {
    logger.error('Error handling /next request:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

Pictures.get('/current.bmp', async (req, res) => {
  const device = req.device!;

  try {
    const immichOpts = getImmichOpts(device);

    const album = await getAlbumInfo({ id: device.albumId }, immichOpts);

    const assets = album.assets
      .filter((asset) => asset.type === AssetTypeEnum.Image)
      .map((asset) => asset.id);

    if (assets.length === 0) {
      return res.status(404).json({ error: 'No image assets in album' });
    }

    if (device.albumOrder === 'asc') {
      assets.reverse();
    }

    const albumChecksum = await xxhash64(assets.join(','));

    if (device.lastAssetId) {
      if (
        device.albumAssetsChecksum !== albumChecksum ||
        !assets.includes(device.lastAssetId)
      ) {
        req.orm.em.assign(device, {
          lastAssetId: null,
        });
        await req.orm.em.flush();
      }
    }

    if (!device.lastAssetId) {
      return res.status(404).json({ error: 'No current asset for device' });
    }

    const assetData = await viewAsset(
      {
        id: device.lastAssetId,
        size: AssetMediaSize.Preview,
      },
      immichOpts,
    );

    const bmpBuffer = await processImage(await assetData.arrayBuffer());

    res.setHeader('Content-Type', 'image/bmp');
    res.send(bmpBuffer);
  } catch (err) {
    logger.error('Error handling /current request:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

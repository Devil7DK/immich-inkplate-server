import {
  AssetMediaSize,
  AssetTypeEnum,
  getAlbumInfo,
  getAllAlbums,
  getAssetInfo,
  viewAsset,
} from '@immich/sdk';
import { Router } from 'express';

import {
  type IAsset,
  type IDropdownItemWithIcon,
  ImmichServerInfo,
} from '../../common/index.js';
import { Device, User } from '../entities/index.js';
import { logger } from '../logger.js';
import { authorized, validate } from '../middlewares/index.js';
import { getImmichOpts, processImage } from '../utils/index.js';

export const Immich = Router();

Immich.get(
  '/albums',
  authorized,
  validate({ query: ImmichServerInfo }),
  async (req, res) => {
    const immichServerUrl = req.query.immichServerUrl;
    const immichApiKey = req.query.immichApiKey;

    if (!immichServerUrl || !immichApiKey) {
      return res.status(400).json({
        message: 'Immich server URL and API key are required!',
      });
    }

    const immichOpts = getImmichOpts({ immichServerUrl, immichApiKey });

    const albums = await getAllAlbums({}, immichOpts);

    const items: IDropdownItemWithIcon[] = [];

    for (const album of albums) {
      let icon = '';

      if (album.albumThumbnailAssetId) {
        try {
          const thumbnail = await viewAsset(
            { id: album.albumThumbnailAssetId, size: AssetMediaSize.Thumbnail },
            immichOpts,
          );

          const buffer = Buffer.from(await thumbnail.arrayBuffer());
          const base64 = buffer.toString('base64');

          icon = `data:image/webp;base64,${base64}`;
        } catch (error) {
          logger.warn('Failed to fetch album cover:', error);
        }
      }

      items.push({
        label: album.albumName,
        value: album.id,
        icon,
      });
    }

    res.json({
      data: items,
      message: 'Successfully fetched albums!',
    });
  },
);

Immich.get('/assets/:deviceId', authorized, async (req, res) => {
  const user = req.user!;
  const deviceId = req.params.deviceId;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, user.id),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found' });
  }

  const immichOpts = getImmichOpts(device);

  try {
    const album = await getAlbumInfo({ id: device.albumId }, immichOpts);

    const assets = album.assets
      .filter((asset) => asset.type === AssetTypeEnum.Image)
      .map<IAsset>((asset) => ({ id: asset.id, name: asset.originalFileName }));

    if (assets.length === 0) {
      return res.status(404).json({ error: 'No image assets in album' });
    }

    if (device.albumOrder === 'asc') {
      assets.reverse();
    }

    return res.json({
      data: assets,
      message: 'Album info fetched successfully',
    });
  } catch (error) {
    logger.error('Error fetching album info:', error);
    return res.status(500).json({ message: 'Failed to fetch album info' });
  }
});

Immich.get('/assets/:deviceId/:assetId', authorized, async (req, res) => {
  const user = req.user!;
  const deviceId = req.params.deviceId;
  const assetId = req.params.assetId;

  const device = await req.orm.em.findOne(Device, {
    id: deviceId,
    user: req.orm.em.getReference(User, user.id),
  });

  if (!device) {
    return res.status(404).json({ message: 'Device not found' });
  }

  const immichOpts = getImmichOpts(device);

  try {
    const assetInfo = await getAssetInfo({ id: assetId }, immichOpts);

    if (!assetInfo) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const assetBlob = await viewAsset(
      { id: assetId, size: AssetMediaSize.Thumbnail },
      immichOpts,
    );

    const bmpBuffer = await processImage(
      await assetBlob.arrayBuffer(),
      335,
      250,
    );

    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', assetId);
    res.setHeader('Last-Modified', assetInfo.updatedAt);
    res.setHeader('Content-Type', 'image/bmp');
    res.send(bmpBuffer);
  } catch (error) {
    logger.error('Error fetching asset:', error);
    return res.status(500).json({ message: 'Failed to fetch asset' });
  }
});

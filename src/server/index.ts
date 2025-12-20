import 'reflect-metadata';

import {
  AssetMediaSize,
  AssetTypeEnum,
  getAlbumInfo,
  init,
  viewAsset,
} from '@immich/sdk';
import { type MikroORM, RequestContext } from '@mikro-orm/sqlite';
import cookieParser from 'cookie-parser';
import express from 'express';
import { existsSync } from 'fs';
import { xxhash64 } from 'hash-wasm';
import { createServer } from 'http';
import { join } from 'path';

import type { IUser } from '../common/index.js';
import { config } from './config.js';
import { initializeDatabase } from './database.js';
import { processImage } from './image.js';
import { logger } from './logger.js';
import { Auth, Devices, Immich } from './routers/index.js';
import { state } from './state.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser;
      orm: MikroORM;
    }
  }
}

initializeDatabase().then((orm) => {
  if (!orm) {
    logger.error('Database initialization failed. Exiting.');
    process.exit(1);
  }

  const app = express();

  const server = createServer(app);

  const authorizedDevices: Set<string> = new Set(
    config.AUTHORIZED_DEVICE_IDS.split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0),
  );

  init({
    baseUrl: `${config.IMMICH_SERVER_URL}/api`,
    apiKey: config.IMMICH_API_KEY,
  });

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use((req, _, next) => {
    req.orm = orm;
    RequestContext.create(orm.em, next);
  });

  const apiRouter = express.Router();

  apiRouter.use('/auth', Auth);
  apiRouter.use('/devices', Devices);
  apiRouter.use('/immich', Immich);

  app.use('/api', apiRouter);

  app.use((req, res, next) => {
    if (!req.url.endsWith('.bmp') && req.url !== '/reset') {
      return next();
    }

    let deviceId = req.headers['x-device-id'];

    if (!deviceId) {
      deviceId = req.query.deviceId as string;
    }

    if (
      !deviceId ||
      Array.isArray(deviceId) ||
      !authorizedDevices.has(deviceId)
    ) {
      return res.status(403).json({ error: 'Unauthorized device' });
    }

    (req as unknown as { deviceId: string }).deviceId = deviceId;

    const voltage = req.query.voltage;

    if (voltage) {
      const voltage = parseFloat(req.query.voltage as string);

      if (!isNaN(voltage)) {
        const deviceState = state.getDeviceState(deviceId);

        const now = Date.now();

        state.updateDeviceState(deviceId, {
          batteryHistory: [
            ...(deviceState.batteryHistory ?? []),
            { timestamp: now, voltage },
          ],
        });
      }
    }

    next();
  });

  app.get('/next.bmp', async (req, res) => {
    const deviceId = (req as unknown as { deviceId: string }).deviceId;

    const deviceState = state.getDeviceState(deviceId);

    try {
      const album = await getAlbumInfo({ id: config.IMMICH_ALBUM_ID });

      const assets = album.assets
        .filter((asset) => asset.type === AssetTypeEnum.Image)
        .map((asset) => asset.id);

      if (assets.length === 0) {
        return res.status(404).json({ error: 'No image assets in album' });
      }

      if (config.ALBUM_ORDER === 'asc') {
        assets.reverse();
      }

      const albumChecksum = await xxhash64(assets.join(','));

      if (deviceState.lastAssetId) {
        if (
          deviceState.albumAssetsChecksum !== albumChecksum ||
          !assets.includes(deviceState.lastAssetId) ||
          assets.findIndex((id) => id === deviceState.lastAssetId) ===
            assets.length - 1
        ) {
          state.updateDeviceState(deviceId, {
            lastAssetId: null,
          });
        }
      }

      const assetId =
        assets.find(
          (_, index, arr) =>
            index && arr[index - 1] === deviceState.lastAssetId,
        ) ?? assets[0]!;

      const assetData = await viewAsset({
        id: assetId,
        size: AssetMediaSize.Preview,
      });

      const bmpBuffer = await processImage(await assetData.arrayBuffer());

      res.setHeader('Content-Type', 'image/bmp');
      res.send(bmpBuffer);

      state.updateDeviceState(deviceId, {
        lastAssetId: assetId,
        albumAssetsChecksum: albumChecksum,
      });
    } catch (err) {
      logger.error('Error handling /next request:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/current.bmp', async (req, res) => {
    const deviceId = (req as unknown as { deviceId: string }).deviceId;

    const deviceState = state.getDeviceState(deviceId);

    try {
      const album = await getAlbumInfo({ id: config.IMMICH_ALBUM_ID });

      const assets = album.assets
        .filter((asset) => asset.type === AssetTypeEnum.Image)
        .map((asset) => asset.id);

      if (assets.length === 0) {
        return res.status(404).json({ error: 'No image assets in album' });
      }

      if (config.ALBUM_ORDER === 'asc') {
        assets.reverse();
      }

      const albumChecksum = await xxhash64(assets.join(','));

      if (deviceState.lastAssetId) {
        if (
          deviceState.albumAssetsChecksum !== albumChecksum ||
          !assets.includes(deviceState.lastAssetId)
        ) {
          state.updateDeviceState(deviceId, {
            lastAssetId: null,
          });
        }
      }

      if (!deviceState.lastAssetId) {
        return res.status(404).json({ error: 'No current asset for device' });
      }

      const assetData = await viewAsset({
        id: deviceState.lastAssetId,
        size: AssetMediaSize.Preview,
      });

      const bmpBuffer = await processImage(await assetData.arrayBuffer());

      res.setHeader('Content-Type', 'image/bmp');
      res.send(bmpBuffer);
    } catch (err) {
      logger.error('Error handling /current request:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/reset', (req, res) => {
    const deviceId = (req as unknown as { deviceId: string }).deviceId;

    state.updateDeviceState(deviceId, {
      lastAssetId: null,
    });

    res.json({ message: 'Device state reset' });
  });

  try {
    server.listen(config.PORT, async () => {
      logger.info(`Server is running on port ${config.PORT}`);

      if (config.isDevelopment) {
        logger.info(
          'Running in development mode. Will try to attachte vite...',
        );

        try {
          const { default: ViteExpress } = await import('vite-express');

          await ViteExpress.bind(app, server);
          logger.info('Vite attached successfully!');
        } catch (error) {
          logger.warn('Failed to attach vite!', error);
        }
      }

      if (config.isProduction) {
        const publicDir = join(process.cwd(), 'public');
        const indexHtml = join(publicDir, 'index.html');

        logger.info(
          `Running in production mode. Will try to serve static files from "${publicDir}...`,
        );

        if (existsSync(publicDir) && existsSync(indexHtml)) {
          app.use(express.static(publicDir));

          app.get('{*splat}', (_, res) => {
            res.sendFile(indexHtml);
          });
        } else {
          logger.warn(
            `Public directory at "${publicDir}" doesn't exist! Static files won't be served.`,
          );
        }
      }
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
});

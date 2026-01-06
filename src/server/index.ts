import 'reflect-metadata';

import { type MikroORM, RequestContext } from '@mikro-orm/sqlite';
import cookieParser from 'cookie-parser';
import express from 'express';
import { existsSync } from 'fs';
import { createServer } from 'http';
import { join } from 'path';
import type { Server } from 'socket.io';

import type { IUser } from '../common/index.js';
import { config } from './config.js';
import { initializeDatabase } from './database.js';
import { type Device } from './entities/index.js';
import { logger } from './logger.js';
import { Auth, Devices, Immich, Pictures } from './routers/index.js';
import { initializeSocket } from './socket.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser;
      device?: Device;
      orm: MikroORM;
      io: Server;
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

  const io = initializeSocket(server, orm);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use((req, _, next) => {
    req.io = io;
    req.orm = orm;
    RequestContext.create(orm.em, next);
  });

  const apiRouter = express.Router();

  apiRouter.use('/auth', Auth);
  apiRouter.use('/devices', Devices);
  apiRouter.use('/immich', Immich);

  app.use('/api', apiRouter);

  app.use(Pictures);

  try {
    server.listen(config.PORT, async () => {
      logger.info(`Server is running on port ${config.PORT}`);

      if (config.isDevelopment) {
        logger.info(
          'Running in development mode. Will try to attachte vite...',
        );

        try {
          const { default: ViteExpress } = await import('vite-express');

          ViteExpress.config({
            inlineViteConfig: {
              base: '/',
            },
          });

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

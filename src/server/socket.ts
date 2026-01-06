import type { MikroORM } from '@mikro-orm/sqlite';
import { parseCookie } from 'cookie';
import { Server as HttpServer } from 'http';
import type { JwtPayload } from 'jsonwebtoken';
import { Server } from 'socket.io';

import { User } from './entities';
import { logger } from './logger';
import { verifyToken } from './utils';

export function initializeSocket(server: HttpServer, orm: MikroORM) {
  const io = new Server(server);

  io.on('connection', async (socket) => {
    const em = orm.em.fork();

    const cookies = parseCookie(socket.handshake.headers.cookie || '');

    const token = cookies.token;

    if (!token) {
      socket.disconnect(true);
      return;
    }

    const payload: JwtPayload = verifyToken(token);

    if (!payload?.sub) {
      socket.disconnect(true);
      return;
    }

    const user = await em.findOne(
      User,
      { id: payload.sub },
      {
        exclude: ['password'],
      },
    );

    if (!user) {
      socket.disconnect(true);
      return;
    }

    socket.join(`user-${user.id}`);

    logger.info(`User ${user.id} connected via socket.`);

    socket.on('disconnect', () => {
      logger.info(`User ${user.id} disconnected from socket.`);
    });
  });

  return io;
}

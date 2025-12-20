import { type RequestHandler } from 'express';
import type { JwtPayload } from 'jsonwebtoken';

import { User } from '../entities/index.js';
import { verifyToken } from '../utils/index.js';

export const authorized: RequestHandler = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token)
      return res.status(401).json({ error: 'Unauthorized: Token missing' });

    const payload: JwtPayload = verifyToken(token);

    if (!payload?.sub)
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });

    const user = await req.orm.em.findOne(
      User,
      { id: payload.sub },
      {
        exclude: ['password'],
      },
    );

    if (!user)
      return res.status(401).json({ error: 'Unauthorized: User not found' });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

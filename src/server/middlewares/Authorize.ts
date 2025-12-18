import { type RequestHandler } from 'express';
import type { JwtPayload } from 'jsonwebtoken';

import { User } from '../models/index.js';
import { verifyToken } from '../utils/index.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export const authorized: RequestHandler = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token)
      return res.status(401).json({ error: 'Unauthorized: Token missing' });

    const payload: JwtPayload = verifyToken(token);

    if (!payload?.sub)
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });

    const user = await User.findOne({
      where: { id: payload.sub },
      attributes: { exclude: ['password'] },
    });

    if (!user)
      return res.status(401).json({ error: 'Unauthorized: User not found' });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

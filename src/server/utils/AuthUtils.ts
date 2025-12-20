import { type RequestOpts } from '@oazapfts/runtime';
import { compareSync, hashSync } from 'bcrypt';
import jwt from 'jsonwebtoken';
import parseDuration from 'parse-duration';

import type { IImmichServerInfo } from '../../common/index.js';
import { config } from '../config';

export const encryptPassword = (password: string): string => {
  return hashSync(password, 10);
};

export const isPasswordValid = (
  password: string,
  hashedPassword: string,
): boolean => {
  return compareSync(password, hashedPassword);
};

export const generateToken = (userId: string) => {
  return jwt.sign({}, config.JWT_SECRET, {
    subject: userId,
    expiresIn: parseDuration(config.JWT_EXPIRES_IN) || '30d',
  });
};

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, config.JWT_SECRET) as jwt.JwtPayload;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token!');
    } else if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired!');
    } else {
      throw new Error('Token verification failed!');
    }
  }
};

export const getImmichOpts = (serverInfo: IImmichServerInfo): RequestOpts => {
  return {
    baseUrl: `${serverInfo.immichServerUrl}/api`,
    headers: {
      'X-Api-Key': serverInfo.immichApiKey,
    },
  };
};

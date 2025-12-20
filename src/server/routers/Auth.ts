import {
  type Request,
  type RequestHandler,
  type Response,
  Router,
} from 'express';

import { LoginPayload } from '../../common/index.js';
import { User } from '../entities/index.js';
import { authorized, validate } from '../middlewares/index.js';
import { generateToken, isPasswordValid } from '../utils/index.js';

export const Auth = Router();

Auth.post('/login', validate({ body: LoginPayload }), async (req, res) => {
  const { email, password } = req.body;

  const user = await req.orm.em.findOne(User, { email });

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!isPasswordValid(password, user.password!)) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  const token = generateToken(user.id);

  res.cookie('token', token, { httpOnly: true });

  res.json({ message: 'Login successful' });
});

Auth.get('/me', authorized, ((req: Request, res: Response) => {
  res.json({ data: req.user, message: 'User retrieved successfully' });
}) as unknown as RequestHandler);

Auth.get('/logout', (_, res) => {
  res.clearCookie('token');

  res.json({ message: 'Logout successful' });
});

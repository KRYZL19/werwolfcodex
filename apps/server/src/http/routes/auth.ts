import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { z } from 'zod';

import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

const guestRequestSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters long')
    .max(16, 'Username must not exceed 16 characters'),
});

export const authRouter = Router();

authRouter.post('/guest', async (req, res) => {
  const parseResult = guestRequestSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.flatten() });
  }

  const { username } = parseResult.data;

  const user = await prisma.user.create({
    data: {
      username,
    },
  });

  const token = jwt.sign(
    {
      sub: user.id,
      username,
    },
    env.JWT_SECRET,
    {
      expiresIn: '1h',
    },
  );

  logger.info('Guest token issued', { userId: user.id });

  res.json({ token });
});

authRouter.post('/refresh', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }

  const token = authHeader.substring('Bearer '.length);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string; username: string };
    const freshToken = jwt.sign({ sub: payload.sub, username: payload.username }, env.JWT_SECRET, {
      expiresIn: '1h',
      jwtid: nanoid(),
    });
    res.json({ token: freshToken });
  } catch (error) {
    logger.warn('Token refresh failed', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

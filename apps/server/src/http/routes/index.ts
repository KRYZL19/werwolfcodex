import type { Express } from 'express';

import { authRouter } from './auth.js';
import { lobbyRouter } from './lobbies.js';

export function registerRoutes(app: Express) {
  app.use('/auth', authRouter);
  app.use('/lobbies', lobbyRouter);
}

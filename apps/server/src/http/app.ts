import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from '../config/env.js';
import { registerRoutes } from './routes/index.js';

export function createHttpApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: env.ALLOWED_ORIGINS,
      credentials: true,
    }),
  );
  app.use(express.json());

  registerRoutes(app);

  app.get('/healthz', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return app;
}

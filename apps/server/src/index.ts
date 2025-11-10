import http from 'http';

import { env } from './config/env.js';
import { createHttpApp } from './http/app.js';
import { createSocketServer } from './websocket/socket.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  const app = createHttpApp();
  const server = http.createServer(app);
  createSocketServer(server);

  server.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT}`);
  });
}

void bootstrap();

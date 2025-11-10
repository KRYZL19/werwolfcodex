import { PrismaClient } from '@prisma/client';

import { env } from './env.js';
import { logger } from '../utils/logger.js';

class PrismaSingleton {
  private static instance: PrismaClient | null = null;

  static getInstance(): PrismaClient {
    if (!PrismaSingleton.instance) {
      PrismaSingleton.instance = new PrismaClient({
        datasources: {
          db: {
            url: env.DATABASE_URL,
          },
        },
      });
      void PrismaSingleton.configure();
    }
    return PrismaSingleton.instance;
  }

  private static async configure() {
    try {
      const client = PrismaSingleton.instance;
      if (!client) {
        return;
      }
      await client.$executeRawUnsafe('PRAGMA journal_mode=WAL;');
      await client.$executeRawUnsafe('PRAGMA foreign_keys=ON;');
      await client.$executeRawUnsafe('PRAGMA synchronous=NORMAL;');
      await client.$executeRawUnsafe('PRAGMA busy_timeout=5000;');
      logger.info('SQLite pragmas applied (WAL, FK, synchronous=NORMAL, busy_timeout=5000ms)');
    } catch (error) {
      logger.error('Failed to configure SQLite pragmas', error);
    }
  }
}

export const prisma = PrismaSingleton.getInstance();

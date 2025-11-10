import { prisma } from '../src/config/prisma.js';
import { logger } from '../src/utils/logger.js';

async function main() {
  const lobbyCount = await prisma.lobby.count();
  if (lobbyCount > 0) {
    logger.info('Seed skipped: database already contains lobbies');
    return;
  }

  const lobby = await prisma.lobby.create({
    data: {
      code: '0001',
      hostId: 'seed-host',
      isPublic: true,
      maxPlayers: 10,
      configJson: JSON.stringify({ preset: 'classic' }),
    },
  });

  logger.info('Seeded lobby', { lobbyId: lobby.id, code: lobby.code });
}

main()
  .catch((error) => {
    logger.error('Seed failed', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

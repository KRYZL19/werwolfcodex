import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { nanoid } from 'nanoid';
import { z } from 'zod';

import { prisma } from '../../config/prisma.js';
import { LobbyManager } from '../../game/state/lobby-manager.js';
import { logger } from '../../utils/logger.js';

const lobbyCreateSchema = z.object({
  isPublic: z.boolean().optional().default(false),
  maxPlayers: z.number().int().min(7).max(16).optional().default(12),
  configJson: z.string().optional(),
});

const lobbyJoinSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters long')
    .max(16, 'Username must not exceed 16 characters'),
});

export const lobbyRouter = Router();

const lobbyManager = LobbyManager.getInstance();

lobbyRouter.post('/', async (req, res) => {
  const parse = lobbyCreateSchema.safeParse(req.body ?? {});
  if (!parse.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ errors: parse.error.flatten() });
  }

  const { isPublic, maxPlayers, configJson } = parse.data;

  const code = await lobbyManager.generateLobbyCode();

  const hostId = req.headers['x-user-id'];
  const lobby = await prisma.lobby.create({
    data: {
      code,
      isPublic,
      maxPlayers,
      hostId: typeof hostId === 'string' ? hostId : nanoid(),
      configJson: configJson ?? '{}',
    },
  });

  logger.info('Lobby created', { lobbyId: lobby.id, code: lobby.code });

  res.status(StatusCodes.CREATED).json({ code: lobby.code, lobbyId: lobby.id });
});

lobbyRouter.get('/:code', async (req, res) => {
  const { code } = req.params;

  const lobby = await prisma.lobby.findUnique({
    where: { code },
    include: { members: true },
  });

  if (!lobby) {
    return res.status(StatusCodes.NOT_FOUND).json({ error: 'Lobby not found' });
  }

  res.json({ lobby });
});

lobbyRouter.post('/:code/join', async (req, res) => {
  const { code } = req.params;
  const parse = lobbyJoinSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(StatusCodes.BAD_REQUEST).json({ errors: parse.error.flatten() });
  }

  const lobby = await prisma.lobby.findUnique({
    where: { code },
    include: { members: true },
  });

  if (!lobby) {
    return res.status(StatusCodes.NOT_FOUND).json({ error: 'Lobby not found' });
  }

  if (lobby.members.length >= lobby.maxPlayers) {
    return res.status(StatusCodes.CONFLICT).json({ error: 'Lobby is full' });
  }

  const username = parse.data.username;

  const existingMember = lobby.members.find(
    (member) => member.username.toLowerCase() === username.toLowerCase(),
  );
  if (existingMember) {
    return res.status(StatusCodes.CONFLICT).json({ error: 'Username already taken in this lobby' });
  }

  const userId = req.headers['x-user-id'];
  const user = await prisma.user.upsert({
    where: {
      id: typeof userId === 'string' ? userId : 'guest-' + nanoid(),
    },
    update: {
      username,
    },
    create: {
      id: typeof userId === 'string' ? userId : undefined,
      username,
    },
  });

  const member = await prisma.lobbyMember.create({
    data: {
      lobbyId: lobby.id,
      userId: user.id,
      username,
    },
  });

  lobbyManager.attachMember(lobby.code, {
    id: member.id,
    lobbyId: lobby.id,
    userId: user.id,
    username,
  });

  logger.info('Member joined lobby', { lobbyId: lobby.id, userId: user.id });

  res.status(StatusCodes.CREATED).json({ memberId: member.id, lobbyId: lobby.id });
});

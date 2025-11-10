import type { Server as HttpServer } from 'http';

import type { Server, Socket } from 'socket.io';
import { Server as SocketIOServer } from 'socket.io';

import { env } from '../config/env.js';
import { LobbyManager } from '../game/state/lobby-manager.js';
import { logger } from '../utils/logger.js';

interface ServerToClientEvents {
  'lobby:state': (payload: unknown) => void;
}

interface ClientToServerEvents {
  'lobby:join': (payload: { code: string; username: string }) => void;
  disconnect: () => void;
}

export function createSocketServer(httpServer: HttpServer) {
  const io: Server<ClientToServerEvents, ServerToClientEvents> = new SocketIOServer(httpServer, {
    cors: {
      origin: env.ALLOWED_ORIGINS,
      credentials: true,
    },
  });

  const lobbyManager = LobbyManager.getInstance();

  io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
    logger.info('Socket connected', { socketId: socket.id });

    socket.on('lobby:join', async ({ code, username }) => {
      const lobby = lobbyManager.getLobby(code);
      if (!lobby) {
        socket.emit('lobby:state', { error: 'Lobby not active on this node' });
        return;
      }
      socket.join(code);
      io.to(code).emit('lobby:state', {
        lobbyId: lobby.lobbyId,
        code,
        members: Array.from(lobby.members.values()),
        lastJoined: username,
      });
    });

    socket.on('disconnect', () => {
      logger.info('Socket disconnected', { socketId: socket.id });
    });
  });

  return io;
}

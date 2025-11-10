import { nanoid } from 'nanoid';

import { prisma } from '../../config/prisma.js';
import { logger } from '../../utils/logger.js';

type LobbyMemberState = {
  id: string;
  lobbyId: string;
  userId: string;
  username: string;
};

type LobbyRuntimeState = {
  lobbyId: string;
  code: string;
  members: Map<string, LobbyMemberState>;
};

export class LobbyManager {
  private static instance: LobbyManager | null = null;

  static getInstance() {
    if (!LobbyManager.instance) {
      LobbyManager.instance = new LobbyManager();
    }
    return LobbyManager.instance;
  }

  private lobbies: Map<string, LobbyRuntimeState> = new Map();

  async generateLobbyCode() {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const code = Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, '0');
      const exists = await prisma.lobby.findUnique({ where: { code } });
      if (!exists) {
        return code;
      }
    }

    const fallback = nanoid(6).slice(0, 4).toUpperCase();
    logger.warn('Fallback lobby code generated after collisions', { fallback });
    return fallback;
  }

  attachMember(code: string, member: LobbyMemberState) {
    const lobby = this.lobbies.get(code);
    if (!lobby) {
      this.lobbies.set(code, {
        lobbyId: member.lobbyId,
        code,
        members: new Map([[member.id, member]]),
      });
      return;
    }

    lobby.members.set(member.id, member);
  }

  removeMember(code: string, memberId: string) {
    const lobby = this.lobbies.get(code);
    if (!lobby) {
      return;
    }
    lobby.members.delete(memberId);
    if (lobby.members.size === 0) {
      this.lobbies.delete(code);
      logger.info('Lobby removed from runtime map due to zero members', { code });
    }
  }

  getLobby(code: string) {
    return this.lobbies.get(code);
  }
}

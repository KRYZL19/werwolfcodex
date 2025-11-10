import { describe, expect, it, vi, beforeEach } from 'vitest';

import { LobbyManager } from './lobby-manager.js';

vi.mock('../../config/prisma.js', () => ({
  prisma: {
    lobby: {
      findUnique: vi.fn().mockResolvedValue(null),
    },
  },
}));

describe('LobbyManager', () => {
  beforeEach(() => {
    const instance = LobbyManager.getInstance() as unknown as { lobbies: Map<string, unknown> };
    instance.lobbies.clear();
  });

  it('generates a 4 digit code', async () => {
    const manager = LobbyManager.getInstance();
    const code = await manager.generateLobbyCode();
    expect(code).toHaveLength(4);
  });

  it('attaches and retrieves lobby members', () => {
    const manager = LobbyManager.getInstance();
    manager.attachMember('1234', {
      id: 'member-1',
      lobbyId: 'lobby-1',
      userId: 'user-1',
      username: 'Alice',
    });

    const lobby = manager.getLobby('1234');
    expect(lobby).toBeDefined();
    expect(lobby?.members.size).toBe(1);
  });
});

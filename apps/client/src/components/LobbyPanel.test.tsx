import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

import { LobbyPanel } from './LobbyPanel';

vi.mock('@tanstack/react-query', () => ({
  useMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
  useQueryClient: () => ({
    invalidateQueries: vi.fn(),
  }),
}));

vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
  },
}));

vi.mock('../state/lobby-store.ts', () => ({
  useLobbyStore: () => ({
    lobby: null,
    setLobby: vi.fn(),
  }),
}));

describe('LobbyPanel', () => {
  it('renders join and create forms', () => {
    const { getByText } = render(<LobbyPanel />);
    expect(getByText('Beitreten')).toBeInTheDocument();
    expect(getByText('Neue Lobby')).toBeInTheDocument();
  });
});

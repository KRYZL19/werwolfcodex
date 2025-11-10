import { create } from 'zustand';

type LobbyState = {
  code: string;
  memberId?: string;
};

type LobbyStore = {
  lobby: LobbyState | null;
  setLobby: (lobby: LobbyState | null) => void;
};

export const useLobbyStore = create<LobbyStore>((set) => ({
  lobby: null,
  setLobby: (lobby) => set({ lobby }),
}));

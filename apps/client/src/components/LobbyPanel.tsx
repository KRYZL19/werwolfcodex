import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

import { useLobbyStore } from '../state/lobby-store.ts';
import { cn } from '../utils/cn.ts';

const USERNAME_REGEX = /^[A-Za-z0-9_\-]{3,16}$/;

export function LobbyPanel() {
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { lobby, setLobby } = useLobbyStore();

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (!USERNAME_REGEX.test(username)) {
        throw new Error('Ungültiger Benutzername (3-16 Zeichen, alphanumerisch, - oder _)');
      }
      if (code.length !== 4) {
        throw new Error('Lobby-Code muss vierstellig sein');
      }
      const response = await axios.post(`/lobbies/${code}/join`, { username });
      return response.data;
    },
    onSuccess: async (data) => {
      setError(null);
      setLobby({
        code,
        memberId: data.memberId,
      });
      await queryClient.invalidateQueries({ queryKey: ['lobby', code] });
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.post('/lobbies', { isPublic: true });
      return response.data as { code: string };
    },
    onSuccess: (data) => {
      setCode(data.code);
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  return (
    <section className="grid gap-8 md:grid-cols-2">
      <motion.div
        className="rounded-3xl border border-night-800 bg-night-800/60 p-8 shadow-xl backdrop-blur-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
      >
        <h2 className="font-display text-2xl text-night-accent">Beitreten</h2>
        <p className="mt-2 text-sm text-night-700">
          Gib den vierstelligen Lobby-Code und deinen Benutzernamen ein. Die Kombination muss innerhalb der Lobby eindeutig sein.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError(null);
            joinMutation.mutate();
          }}
        >
          <label className="block text-sm uppercase tracking-[0.2em] text-night-700">Lobby-Code</label>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
            className="w-full rounded-xl border border-night-700 bg-night-900/70 px-4 py-3 font-mono text-lg tracking-widest text-night-accent shadow-inner focus:outline-none focus:ring focus:ring-night-accent/40"
          />
          <label className="block text-sm uppercase tracking-[0.2em] text-night-700">Benutzername</label>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-xl border border-night-700 bg-night-900/70 px-4 py-3 text-night-accent shadow-inner focus:outline-none focus:ring focus:ring-night-accent/40"
          />
          {error && <p className="text-sm text-night-danger">{error}</p>}
          <button
            type="submit"
            disabled={joinMutation.isPending}
            className={cn(
              'w-full rounded-xl bg-night-accent px-4 py-3 font-semibold text-night-900 transition-all hover:shadow-glow-purple focus:outline-none focus:ring focus:ring-night-accent/60',
              joinMutation.isPending && 'opacity-60',
            )}
          >
            {joinMutation.isPending ? 'Verbinde …' : 'Lobby betreten'}
          </button>
        </form>
      </motion.div>
      <motion.div
        className="rounded-3xl border border-night-800 bg-night-800/30 p-8 shadow-lg backdrop-blur-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
      >
        <h2 className="font-display text-2xl text-night-accent">Neue Lobby</h2>
        <p className="mt-2 text-sm text-night-700">
          Erstelle eine neue Lobby mit Standard-Presets. Erweiterte Konfiguration erfolgt später im Host-Dashboard.
        </p>
        <button
          type="button"
          onClick={() => createMutation.mutate()}
          className="mt-6 w-full rounded-xl border border-night-accent px-4 py-3 font-semibold text-night-accent transition hover:bg-night-accent/10 focus:outline-none focus:ring focus:ring-night-accent/60"
        >
          {createMutation.isPending ? 'Erstelle …' : 'Lobby erstellen'}
        </button>
        {lobby && (
          <div className="mt-6 rounded-2xl border border-night-700 bg-night-900/60 p-4 text-sm">
            <p className="text-night-700">Aktive Lobby</p>
            <p className="font-mono text-lg text-night-accent">{lobby.code}</p>
            <p className="mt-2 text-night-700">Mitglieds-ID: {lobby.memberId ?? 'n/a'}</p>
          </div>
        )}
      </motion.div>
    </section>
  );
}

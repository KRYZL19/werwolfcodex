import { useMemo } from 'react';
import { motion } from 'framer-motion';

import { LobbyPanel } from './components/LobbyPanel.tsx';
import { NightCycleBackground } from './components/NightCycleBackground.tsx';

function App() {
  const timestamp = useMemo(() => new Date().toISOString(), []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-night-900">
      <NightCycleBackground />
      <main className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-12">
        <header className="flex items-center justify-between">
          <motion.h1
            className="font-display text-4xl font-semibold tracking-wide text-night-accent drop-shadow-glow-purple"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            Werwolf Codex
          </motion.h1>
          <div className="text-sm text-night-700">
            Build snapshot <span className="font-mono text-night-accent">{timestamp}</span>
          </div>
        </header>
        <LobbyPanel />
      </main>
    </div>
  );
}

export default App;

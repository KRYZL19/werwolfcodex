# Werwolf Codex

Werwolf Codex ist eine modulare Monorepo-Codebasis für ein modernes Online-Multiplayer-Werwolf-Spiel. Das Projekt bündelt Client, Server, Infrastruktur und Dokumentation an einem Ort und bildet damit die Grundlage für die Umsetzung der vollständigen Produktvision.

- **Client**: React + TypeScript (Vite) mit TailwindCSS und Framer Motion für eine stilvolle Dark-Fantasy-UX.
- **Server**: Node.js + TypeScript mit Express und Socket.IO für Echtzeitspiel und REST-APIs.
- **Persistenz**: SQLite im WAL-Modus, angesteuert über Prisma.
- **Tests**: Vitest/Vitest UI, Playwright, k6 (Load Testing) – noch als Platzhalter vorgesehen.
- **Deployment**: Docker-Compose und Railway-kompatible Workflows (siehe `docs/LOCALHOST_AND_RAILWAY.md`).

> **Hinweis:** Diese Codebasis ist ein Startpunkt. Viele Features (z. B. vollständige Rollenlogik, UI-Assets, Anti-Cheat) sind noch nicht implementiert, die Architektur und die Projektstruktur bereiten sie jedoch vor.

## Nächste Schritte

1. Abhängigkeiten installieren (`npm install`).
2. Prisma-Client generieren und Migration anwenden (`npm run db:migrate`).
3. Server und Client parallel starten (`npm run dev`).
4. Die ausführliche Anleitung für lokale Entwicklung und Railway-Deployment in `docs/LOCALHOST_AND_RAILWAY.md` beachten.

## Lizenz

Dieses Projekt steht unter keiner expliziten Lizenz. Bitte vor der Weitergabe eine geeignete Lizenz hinzufügen.

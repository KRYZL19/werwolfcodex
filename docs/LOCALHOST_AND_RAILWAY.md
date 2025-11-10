# Lokale Entwicklung & Deployment auf Railway

Diese Anleitung beschreibt den kompletten Weg von der lokalen Entwicklung bis zum Deployment der Werwolf Codex Plattform auf Railway. Alle Schritte setzen eine aktuelle Node.js LTS-Version (>=18) und Docker voraus.

## 1. Repository klonen & vorbereiten

```bash
git clone <dein-fork-oder-origin-url> werwolfcodex
cd werwolfcodex
```

### 1.1 Abhängigkeiten installieren

```bash
npm install
```

Der Befehl installiert alle Workspace-Abhängigkeiten (Client & Server).

### 1.2 Datenbank vorbereiten

1. Erstelle den Datenbankordner, falls nicht vorhanden:
   ```bash
   mkdir -p data
   ```
2. Führe Migrationen aus und erzeuge den Prisma-Client:
   ```bash
   npm run db:migrate
   ```

Damit wird `./data/game.db` erstellt und in den WAL-Modus versetzt (siehe Server-Bootstrapping).

## 2. Lokalen Entwicklungs-Stack starten

### 2.1 Server

```bash
npm run dev:server
```

Der Server startet auf Port `4000` (siehe `apps/server/src/config/env.ts`). Socket.IO läuft über denselben HTTP-Server. Hot-Reload erfolgt via `ts-node-dev`.

### 2.2 Client

In einem zweiten Terminal:

```bash
npm run dev:client
```

Der Vite-Entwicklungsserver läuft auf Port `5173`. Proxy-Konfigurationen in `vite.config.ts` leiten API-Aufrufe an den Node-Server weiter.

### 2.3 Gemeinsamer Start

Alternativ kannst du Server und Client mit einem Befehl starten:

```bash
npm run dev
```

## 3. Tests & Qualitätssicherung

- `npm run lint` – ESLint und Stylelint (Client) prüfen den Code.
- `npm run test` – Führt Vitest (Client) und Jest/Vitest (Server) aus.
- `npm --workspace @werwolfcodex/server run test:integration` – Integrationstests für Socket-Flows (Platzhalter).
- `npm --workspace @werwolfcodex/client run test:e2e` – Playwright E2E-Tests (noch nicht implementiert).

## 4. Docker-Compose (lokal)

```bash
docker compose up --build
```

- `server` Service: Lädt den Node.js-Server, mountet `./data` als Volume.
- `client` Service: Baut den Produktionsbuild und serviert ihn über eine schlanke Node/Express-Instanz (Platzhalter).
- Hot-Reload ist in der Standardkonfiguration deaktiviert. Für Entwicklung weiterhin `npm run dev` verwenden.

## 5. Deployment auf Railway

### 5.1 Voraussetzungen

- Railway Account
- Railway CLI (`npm install -g @railway/cli`)
- GitHub-Repository (oder GitLab/Bitbucket) mit Zugriff für Railway

### 5.2 Git-Workflow

1. Lege einen neuen Branch an:
   ```bash
   git checkout -b feature/dein-feature
   ```
2. Entwickle dein Feature, führe Tests aus und committe die Änderungen:
   ```bash
   git add .
   git commit -m "feat: beschreibung"
   ```
3. Push den Branch:
   ```bash
   git push origin feature/dein-feature
   ```
4. Erstelle einen Pull Request und lasse ihn reviewen.

### 5.3 Railway-Projekt aufsetzen

1. Melde dich bei Railway an und erstelle ein neues Projekt.
2. Verbinde das Projekt mit deinem Repository (GitHub-Einbindung).
3. Lege zwei Services an:
   - **Server** (Node.js): Root-Verzeichnis `apps/server`. Railway erkennt `package.json` automatisch.
   - **Client** (Static Build): Root-Verzeichnis `apps/client`. Verwende einen Build-Befehl wie `npm install && npm run build` und ein Startkommando über `npm run preview` oder einen dedizierten Static-Server (z. B. `serve`).
4. Richte ein Persistent Volume für `/data` beim Server-Service ein, damit `game.db` erhalten bleibt.
5. Setze Umgebungsvariablen (siehe `.env.example`). Mindestens:
   - `PORT=4000`
   - `DATABASE_URL=file:./data/game.db`
   - `JWT_SECRET=<zufälliger-string>`

### 5.4 Deployment auslösen

Railway triggert Deployments automatisch bei neuen Commits im verknüpften Branch. Alternativ kannst du lokal deployen:

```bash
railway up
```

Stelle sicher, dass vor dem Deployment Migrationen laufen. Nutze Railway-Hooks oder `npm run db:migrate` als Teil des Startbefehls.

## 6. Troubleshooting

- **Datenbank-Lock**: SQLite kann bei konkurrierenden Schreibvorgängen blockieren. Prüfe, ob WAL aktiviert wurde (`PRAGMA journal_mode;`).
- **Socket-Verbindungsprobleme**: Stelle sicher, dass CORS erlaubt ist (`ALLOWED_ORIGINS`).
- **Railway-Volume**: Nach jeder Neu-Deployment muss das Volume korrekt gemountet sein, sonst startet der Server mit einer frischen DB.

## 7. Weiterführende Ressourcen

- Prisma Docs: <https://www.prisma.io/docs>
- Socket.IO Docs: <https://socket.io/docs/v4>
- Railway Docs: <https://docs.railway.app>

Viel Erfolg beim Aufbau von Werwolf Codex!

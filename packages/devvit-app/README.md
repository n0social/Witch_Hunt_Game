# Witch Hunt — Reddit Devvit app (`@witch-hunt/devvit-app`)

Reddit **Devvit Web** package for Witch Hunt: splash → expanded game shell, `/api` lobby on **Redis**, **realtime** seat updates, and the shared **`MatchTransport`** from `@witch-hunt/shared` (same interface as the droplet WebSocket client).

Expanded `game.html` uses `useMatchClient` + Devvit HTTP/realtime; `@witch-hunt/client` exports `match-shell.ts` for future full shell mount.

## Prerequisites

- Node **22+**
- `devvit login` (Reddit developer account)
- A moderated playtest subreddit (&lt;200 members)

## Commands

From the monorepo top level:

```bash
npm install
npm run build -w @witch-hunt/shared
npm run build -w @witch-hunt/devvit-app
```

From `packages/devvit-app`:

```bash
npm run dev          # devvit playtest (set sub in CLI prompt)
npm run deploy       # vite build + devvit upload
npm run launch       # deploy + devvit publish (review)
```

## Layout

| Path | Role |
| --- | --- |
| `devvit.json` | Post entrypoints (`splash.html`, `game.html`), server bundle, Redis + realtime permissions |
| `src/client/` | Splash + expanded match UI (`game.tsx`, `useMatchClient`) |
| `src/client/transport/match-transport.ts` | `createDevvitMatchTransport()` implementing shared `MatchTransport` |
| `src/server/` | Hono lobby + match APIs; Redis `MatchEngine` when 8/8 |
| `src/server/core/match-authority.ts` | Lobby seal, timer advance, save + realtime broadcast |
| `src/shared/api.ts` | JSON contracts (`match_state`, optional `engine` block) |

### Match APIs (after lobby seal)

| Route | Purpose |
| --- | --- |
| `GET /api/match/state` | Public state (advances timers on read; fans out on change) |
| `GET /api/match/private` | Per-user role/journal (authenticated `userId`) |
| `POST /api/match/ready` | Mark ready; can force deal when circle full |
| `POST /api/match/action` | Gameplay `{ message: ClientMessage }` (votes, night, hag, ability) |
| `GET /api/match/chat` | Chat history visible to the current user |
| `POST /api/match/chat` | Send in-post chat (`{ text }`) — realtime `chat_line` fan-out |
| `POST /api/match/leave` | Vacate seat / `playerDeparted` (also on `pagehide` from client) |
| `POST /api/match/presence` | Lobby heartbeat while seated (ghost vacate after ~90s without ping) |
| `POST /api/match/profile` | Lobby display name update (`{ displayName }`) |
| `POST /api/match/tick` | Explicit timer advance + realtime broadcast |

### Chat scope (Devvit vs web)

**Global / universal Reddit chat** (pre-match lobby browser on the standalone site) uses the droplet WebSocket hub at [https://witchhunt.duckdns.org](https://witchhunt.duckdns.org). The in-feed Devvit shell **cannot** open that `wss://` endpoint — Reddit’s iframe CSP only allows `/api/*` on Reddit’s origin ([HTTP fetch / network policy](../../docs/research/devvit-reddit-games-packaging.md)). There is no supported Devvit proxy for the universal chat WebSocket.

- **Web (droplet):** universal chat + per-lobby match chat over WebSockets.
- **Reddit Devvit:** **match-local chat only** (`POST /api/match/chat` + realtime `chat_line` on the post channel). Players who want global chat use the standalone site outside the post.

## Moderator setup

1. Install the app on your subreddit (playtest or approved version).
2. Use menu **Create Witch Hunt post** or install trigger to spawn a custom post.
3. Players open the post → **Enter the circle** → take a seat (8 max per post).

## Docs

- [docs/research/devvit-reddit-games-packaging.md](../../docs/research/devvit-reddit-games-packaging.md)
- [docs/deployment.md#reddit-devvit-path](../../docs/deployment.md)
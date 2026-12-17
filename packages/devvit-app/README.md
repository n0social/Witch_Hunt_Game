# Witch Hunt Online — Reddit Devvit app (`@witch-hunt/devvit-app`)

Reddit app slug: **`witch-hunt-online`** (distinct from the 2016 *Witch Hunt* board game).

Reddit **Devvit Web** package for Witch Hunt Online: splash → expanded game shell, `/api` lobby on **Redis**, **realtime** seat updates, and the shared **`MatchTransport`** from `@witch-hunt/shared` (same interface as the droplet WebSocket client).

Expanded `game.html` uses `useMatchClient` + Devvit HTTP/realtime; `@witch-hunt/client` exports `match-shell.ts` for future full shell mount.

## Prerequisites

- Node **22+**
- `devvit login` (Reddit developer account)
- A moderated playtest subreddit (&lt;200 members)

## Commands

From the monorepo top level:

```bash
npm install
npm run build:devvit              # shared + devvit-app
npm run devvit:smoke              # build only (no devvit login)
```

From `packages/devvit-app`:

```bash
npm run login         # devvit login (browser)
npx devvit whoami     # verify Reddit CLI session
npm run register-app  # once: build + devvit init --force (registers devvit.json name)
npm run playtest:dry  # build only
npm run dev -- r/YourTestSub   # build + devvit playtest (&lt;200-member mod sub)
npm run deploy        # build + devvit upload
npm run launch        # deploy + devvit publish (review)
```

Full moderator playtest steps: [docs/deployment.md#playtest-checklist-moderators](../../docs/deployment.md#playtest-checklist-moderators).

**Windows stuck on CMD?** Read [WINDOWS_PLAYTEST.md](./WINDOWS_PLAYTEST.md) (website vs Reddit) and run `scripts\devvit-playtest-windows.cmd`.

## Layout

| Path | Role |
| --- | --- |
| `devvit.json` | Post entrypoints (`splash.html`, `game.html`), server bundle, Redis + realtime permissions |
| `assets/icon-base.png` | Circle frame art (no title); `assets/icon.png` adds pixel **WITCH / HUNT / ONLINE** via `npm run render-icon` |
| `src/client/` | Splash + expanded match UI (`splash.tsx`, `game.tsx`, `useMatchClient`) |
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

**Global / universal chat** on the standalone site uses droplet `platform: "web"` sessions + WebSocket (`/ws?channel=universal`) or HTTP (`GET/POST /api/chat/universal`). Session JWTs must allow `platform: "web"` in `@witch-hunt/shared` `isSessionClaims` (same fix as the droplet).

Reddit’s iframe **cannot** open droplet `wss://` (CSP). Devvit bridges global chat server-side:

| Route | Role |
| --- | --- |
| `GET /api/global/chat` | Poll droplet `GET /api/chat/universal` (history) |
| `POST /api/global/chat` | Mint/cache `web` session (`rd-{userId}`), `POST` send to droplet |

Set `WITCH_HUNT_WEB_ORIGIN` (default `https://witchhunt.duckdns.org`; `0` / `off` disables bridge). `/api/init` exposes `globalChatAvailable`. Outbound fetch requires `permissions.http.domains` in `devvit.json` (includes `witchhunt.duckdns.org`); republish/playtest upload after changing it.

**Web UI parity:** see [REDDIT_UI_PARITY.md](./REDDIT_UI_PARITY.md) — shared game logic already; porting look/feel is incremental React/CSS work, not wrapping the whole SPA.

- **Web (droplet):** universal + per-lobby match chat over WebSockets (+ HTTP universal for proxies).
- **Reddit Devvit:** global chat via bridge above + **post-local** match chat (`POST /api/match/chat` + realtime).

## HTTP security (parity with droplet)

`src/server/security/` enforces the same bounds as the standalone server WebSocket/HTTP stack:

| Control | Value | Routes |
| --- | --- | --- |
| JSON body max | 64 KiB | All `POST /api/*` match + lobby handlers |
| Gameplay frame max | 16 KiB serialized `message` | `POST /api/match/action` (WS `message_too_large`) |
| Chat text | 500 chars + blocklist | `POST /api/match/chat` (`validateChatText`) |
| Rate limit `match_msg` | 35 / 10s per `userId`+`postId` | `match/action`, `match/chat` (WS flood parity) |
| Rate limit `match_write` | 40 / 60s | `lobby/join`, `match/profile`, `match/ready`, `match/leave`, `match/tick` |
| Rate limit `match_presence` | 15 / 60s | `match/presence` (30s client heartbeat) |

Counters use **Redis** `incrBy` + `expire` (fixed window); on Redis errors the limiter falls back to in-process sliding windows. Errors return `{ status: "error", message, code? }` with HTTP **429** (`rate_limited`), **413** (`body_too_large` / `message_too_large`), or **400** (`bad_json`).

### Splash (`splash.html`)

Compact intro shell before expand: **`GET /api/init`** prefills the Reddit-validated display name (overrides via **Settings** → `localStorage` key `wh-devvit-display-name`, read on game expand in `createDevvitMatchTransport().initSession`). Audio mute uses `match-audio` (`wh-devvit-audio-muted`), shared with the expanded lobby.

## Moderator setup

1. Install the app on your subreddit (playtest or approved version).
2. Use menu **Create Witch Hunt Online post** or install trigger to spawn a custom post.
3. Players open the post → **Enter the circle** → take a seat (8 max per post).

## Docs

- **[docs/devvit-research-implementation/](../../docs/devvit-research-implementation/)** — how playtest/upload actually works, build gates, failures we hit (read this before rewriting the mini-game)
- [docs/research/devvit-reddit-games-packaging.md](../../docs/research/devvit-reddit-games-packaging.md) — platform research
- [docs/deployment.md#reddit-devvit-path](../../docs/deployment.md)
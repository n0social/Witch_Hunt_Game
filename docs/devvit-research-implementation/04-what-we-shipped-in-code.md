# What we shipped in code (reference snapshot)

**Note:** The team is moving toward a **mini-game / ladder** client and may delete most of this UI. Keep this doc so you can salvage patterns without reading the whole tree.

---

## Entrypoints (`devvit.json`)

| Entry | File | UX |
| --- | --- | --- |
| `default` (inline) | `splash.html` → `default.js` | Title + **Enter the circle** in feed-height embed |
| `game` | `game.html` → `game.js` | Expanded match shell (arrival → lobby → match) |

Server: `dist/server/index.cjs` — Hono routes mounted by `@devvit/web/server`.

---

## Client architecture

| Piece | Role |
| --- | --- |
| `splash.tsx` | Inline splash; expand to game surface |
| `game.tsx` | Router between `GameArrivalScreen`, `GameLobbyScreen`, `GameMatchScreen` |
| `useMatchClient.ts` | Poll + realtime subscription; drives UI from public state |
| `transport/match-transport.ts` | `createDevvitMatchTransport()` — implements shared `MatchTransport` |
| `SeatRing.tsx` | Teen day sprites (`./assets/teens/t##_seat##_day.png`) |
| `match-audio.ts` | SFX; mute flag `wh-devvit-audio-muted` |
| `display-name-storage.ts` | `wh-devvit-display-name` overrides Reddit name |

**Not used in Reddit iframe:** browser `WebSocket` to droplet (CSP). All game I/O is `fetch('/api/...')` + Devvit realtime.

---

## Server architecture (high level)

| Area | Location | Notes |
| --- | --- | --- |
| HTTP router | `src/server/routes/api.ts` | Lobby + match REST |
| Menu / triggers | `routes/menu.ts`, `routes/triggers.ts` | Create post, onAppInstall welcome post |
| Lobby / seats | `core/lobby-store.ts`, `realtime-lobby.ts` | Redis; max 8 per post |
| Match authority | `core/match-authority.ts` | Timers, seal, engine save |
| Engine | `core/engine-store.ts` + `@witch-hunt/shared` | Same rules as droplet |
| Match chat | `core/match-chat*.ts` | In-post chat + realtime fan-out |
| Global chat bridge | `core/web-global-chat.ts` | Server-side HTTP to droplet universal chat |
| Security | `security/redis-rate-limit.ts` | Parity with droplet limits (body size, chat text, rate limits) |

---

## Important APIs (after join / expand)

Documented in [packages/devvit-app/README.md](../../packages/devvit-app/README.md). Highlights:

- `GET /api/init` — display name prefills, `globalChatAvailable`
- Lobby join / profile / presence
- `GET /api/match/state`, `POST /api/match/action`, chat routes
- `GET|POST /api/global/chat` — bridge only if HTTP domain approved

---

## Shared package coupling

| Shared module | Devvit use |
| --- | --- |
| `MatchEngine` / messages | Gameplay |
| `validateChatText` | Chat moderation |
| `devvit-envelope` | Optional framing for client messages |
| `isSessionClaims` | Web session minting for global chat bridge (`platform: "web"`) |

Build order: **always** compile `shared` before `devvit-app`.

---

## Permissions (`devvit.json`)

```json
"permissions": {
  "redis": true,
  "realtime": true,
  "http": {
    "enable": true,
    "domains": ["witchhuntonline.duckdns.org", "witchhunt.duckdns.org"]
  }
}
```

`http` is for **server egress only** (global chat bridge), not browser fetch to droplet.

---

## What worked in playtest (manual QA list)

From [DEVVIT_QA.md](../../packages/devvit-app/DEVVIT_QA.md) — automated vs Reddit-only:

**Automated:** bundle shape, sprite files on disk, engine loop tests, chat filter tests, bridge unit tests.

**Needs Reddit:** splash → expand, sprite **render**, global chat live (after domain approval), full match to win overlay, audio in Reddit client.

---

## Droplet-only siblings (not in Devvit upload)

| Path | Role |
| --- | --- |
| `packages/client` | Full web game |
| `packages/server` | WebSocket authority |
| `dist-ui-lab` on droplet | UI lab HTML |

Cross-link: [docs/deployment.md](../deployment.md) § Reddit Devvit path (update app name to **witch-hunt-online** when editing that file).
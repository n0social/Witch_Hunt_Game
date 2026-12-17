# Devvit QA (fun-sized rebuild)

Automated checks you can run **without Reddit**:

```cmd
cd Witch_Hunt_Game
npm run devvit:audit
```

Or from `packages\devvit-app`: `npm run debug:audit` (build + audit + vitest).

## What local QA covers

| Area | How |
| --- | --- |
| WebView bundle | `verify-devvit-build.mjs` — IIFE ~330KB, relative `./default.js`, inlined CSS |
| Sprites | 96× `*_day.png` in `dist/client/assets/teens`, relative `./assets/teens/…` in `SeatRing` |
| Game engine | `devvit-game-loop.test.ts` + existing `match-*` / `engine-serialize` tests (20 vitest tests) |
| Match chat | `match-chat.test.ts`, `devvit-chat-filter.test.ts`, `validateChatText` in loop test |
| Global chat bridge | `web-global-chat.test.ts` (HTTP 200 + graceful empty on `PERMISSION_DENIED`) |
| HTTP allowlist | `devvit.json` → `witchhunt.duckdns.org` |
| Audio assets | `dist/client/audio/*.wav` |

## What still needs Reddit playtest

- [ ] Splash → expanded **game** flow (three UI steps: arrival / lobby / match)
- [ ] Sprites **render** in WebView (not just on disk)
- [ ] **Global chat** live after republish with `http.domains`
- [ ] **Match chat** + vote/abilities through a full match to win overlay
- [ ] Audio in Reddit client

Use post URL with `?playtest=witch-hunt-online` for **`[WH-DEBUG]`** (client) and **`[WH-DEBUG-SERVER]`** (API/bridge) lines in CMD. Event catalog: [DEBUG_PLAYTEST.md](./DEBUG_PLAYTEST.md).
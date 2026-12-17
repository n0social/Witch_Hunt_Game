# Reddit Devvit vs witchhunt.duckdns.org (web client)

**Strategy:** Build a dedicated [**fun-sized client**](./FUN_SIZED_CLIENT.md) for Reddit — same rules, smaller shell — not a wrapper around the website.

## What works today

- **Match rules & transport interface** — `@witch-hunt/shared` (`MatchEngine`, messages, seats, chat types).
- **Reddit path** — Devvit server + Redis + realtime (`packages/devvit-app`), React shell (`splash.tsx`, `game.tsx`), simplified seat grid + vote rail.
- **Web path** — Droplet + WebSocket (`packages/client/src/main.ts`), full stage (teen sprites, lobby layout, rails, music).

Both implement the same game; the **presentation layer** diverged on purpose to ship Reddit early.

## Global chat bridge

Universal chat on the website lives on the droplet (`/api/chat/universal`). Reddit can bridge to it **only if**:

1. `devvit.json` allows `http.domains`: `witchhunt.duckdns.org`
2. You **upload/publish** a new app version after changing permissions (playtest picks it up on refresh after upload)

Set `WITCH_HUNT_WEB_ORIGIN=0` on the Devvit host to disable the bridge and hide global chat in UI.

## Can we “just wrap” the web client?

**Not as a single iframe or one import.** Reasons:

| Constraint | Web (`packages/client`) | Reddit Devvit |
| --- | --- | --- |
| Shell | Vite SPA, ~2k-line `main.ts` imperative DOM/canvas | Inline WebView, React, tight bundle limits |
| Match wire | WebSocket to droplet | Devvit `/api` + `connectRealtime` |
| Auth | Session JWT from droplet | Reddit `context` + Devvit tokens |
| Assets | Full stage, lobby music, multi-tab guard | Copied teen sprites; simplified CSS |

Wrapping would still require a **transport adapter** and a **render target** Devvit allows (no arbitrary external origin in the post).

## Practical path to 1:1 look & feel

Recommended order (shared work, not duplicate logic):

1. **Shared styles** — Extract tokens + layout from `packages/client/src/style.css` into `@witch-hunt/shared` or a new `@witch-hunt/ui` package; import from Devvit `witch-hunt.css`.
2. **Shared components** — Port visual pieces from `main.ts` into React (seat stage, vote rail, chat stack) driven by the same `MatchClientView` the web client already uses via `MatchTransport`.
3. **Assets** — Sync pipelines (teen sprites, audio) via existing copy scripts; add any missing public assets to `devvit-app/public`.
4. **Parity checklist** — Lobby music (optional in embed), night overlays, win card, ability pulse, pixel title — match web screenshots per screen.

The **game logic stays in `@witch-hunt/shared`**; only UI and transport differ.

## What not to do

- Do not load `https://witchhunt.duckdns.org` inside the Reddit post (blocked / wrong UX).
- Do not point match gameplay at the droplet WebSocket from Devvit without a product decision on cross-platform lobbies (today: **per-post** Reddit lobbies).

## Next step for Sky

After `git pull`, restart playtest so **`http.domains`** is in the uploaded manifest. Confirm global chat polls without `PERMISSION_DENIED` in CMD. UI parity is a follow-up track (shared UI package + incremental screens).
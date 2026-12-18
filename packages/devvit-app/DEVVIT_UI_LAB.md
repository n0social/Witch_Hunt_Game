# Devvit UI lab (local preview)

You can **edit how the in-post UI looks** without running `devvit playtest` or a live match. The game engine and Reddit iframe are not required — only the React screens, components, and `witch-hunt.css`.

## What to edit

| Area | Path |
|------|------|
| Layout, spacing, typography, “minecraft” pixel feel | `src/client/witch-hunt.css` |
| Splash | `src/client/splash.tsx` |
| Arrival / lobby / match screens | `src/client/screens/*.tsx` |
| Seat ring, chat, settings | `src/client/components/`, `SeatRing.tsx` |

The full website client under `packages/client/` is separate; Devvit uses the files above.

## Run the lab

From the top of the git clone (after `npm install`):

```bash
cd packages/devvit-app
npm run build:shared
npm run ui:dev
```

Your browser opens **http://127.0.0.1:5199/ui-lab.html** with tabs for Splash, Arrival, Pick seat, and In match. **Vite hot-reloads** when you save CSS or TSX.

Keep that terminal running. If a Cursor/Grok Build **port preview** for `5199` says nothing is listening, the dev server is not up yet — run `npm run ui:dev` again and wait until Vite prints `ready`.

**On your Windows machine:** run `ui:dev` in `packages\devvit-app` locally and use `http://127.0.0.1:5199/ui-lab.html` in your browser. The cloud agent’s port preview only works while the agent has started the same command on the VM.

Fixture data lives in `preview/ui-lab-fixtures.ts` (names, seat fill, match phases). Use **In match → Vote (ring)** to preview the seat grid and abilities; **Discussion** matches live Devvit (chat-only rail — `panelVisible` false).

**Ladder (draft)** is a separate teaser layout (`preview/LadderTeaserScreen.tsx`) aimed at CTA → the web client, not parity with `packages/client/index.html`.

Pull web **ideas** (colors, kit images under `packages/client/public/ui-kit/`) into Devvit CSS/components over time; copying `main.ts` wholesale is out of scope. See `LADDER_CLIENT.md`.

## What this does *not* do

- No Reddit APIs, `/api/init`, or global-chat bridge (match chat uses sample lines only).
- No guarantee that audio or `@devvit/web` hooks behave like production — use playtest for that after visual passes.

## Host on the droplet (does not restart the game server)

Static UI lab only — **no** `witch-hunt.service` restart, **no** full `push-production.sh`.

From the top of the git clone (Cloud Agent needs deploy SSH secrets):

```bash
bash scripts/deploy/push-devvit-ui-lab.sh
```

Public URL: **https://witchhunt.duckdns.org/devvit-ui-lab/ui-lab.html** (served by Caddy from `dist-ui-lab`; live match/API stay on port 8787).

## Cursor tunnel / `allowedHosts`

`vite.ui-lab.config.ts` sets `server.allowedHosts: true` so `*.cursorvm.com` port previews work. Pull latest and restart `npm run ui:dev`.

## After UI changes

When you are happy with the lab preview:

```bash
npm run dev
```

…in `packages/devvit-app` for a real playtest post, or `push-devvit-ui-lab.sh` to refresh the droplet copy.
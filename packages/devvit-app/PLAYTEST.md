# Devvit local playtest (before `devvit upload`)

## Prerequisites

- Node **22+**
- `git` clone of this repo
- Reddit developer account and **`devvit login`** (browser OAuth)
- A **moderated playtest subreddit** with **&lt;200 members** (Devvit requirement)

## 1. Get the code

```bash
git clone https://github.com/n0social/Witch_Hunt_Game.git
cd Witch_Hunt_Game
git checkout cursor/witch-hunt-docs-4676
npm install
```

## 2. Smoke build (no Reddit)

**Top-level clone folder** (`Witch_Hunt_Game`):

```bash
npm run build:devvit
```

**From `packages/devvit-app`** (calls the same monorepo script):

```bash
npm run build:devvit
```

Or only the Devvit bundle (after shared is already built):

```bash
npm run build
```

**Windows (CMD) — first-time order** (start in top-level `Witch_Hunt_Game`):

```cmd
npm install
cd packages\devvit-app
npm run login
npm run register-app
npm run dev
```

`register-app` and `dev` each run `npm run build` first (Vite writes `dist\client\splash.html` + `game.html` required by `devvit.json`). Skip `npx devvit init --force` unless you already ran `register-app`.

`npm audit` / `npm audit fix --force` are optional; do not run `--force` before playtest unless you accept breaking dependency bumps.

## 3. Log in to Devvit (once per machine)

```bash
cd packages/devvit-app
npx devvit login
npx devvit whoami
```

## 3b. Register the app with Reddit (once per machine / app name)

Playtest fails with **“Your app doesn't exist yet”** until Reddit knows the `name` in `devvit.json` (`witch-hunt-online`). From `packages/devvit-app`:

```bash
npm run register-app
```

Windows CMD (same script, or run `scripts\devvit-register.cmd`):

```cmd
cd packages\devvit-app
npm run register-app
```

That runs **build** (creates `dist/client/splash.html` + `game.html`), then `devvit init --force`. Complete any browser prompts.

Do **not** run bare `npx devvit init --force` before a build — the CLI fails if those HTML paths are missing.

## 4. Playtest on your sub

Default playtest sub is **`PlayWitchHuntOnline`** (`r/PlayWitchHuntOnline`) via `devvit.json` → `dev.subreddit`. Create that community on Reddit, mod it, keep it under 200 members for playtest.

Replace `your_playtest_sub` only if you use another sub — name **without** `r/` prefix:

```bash
cd packages/devvit-app
npm run dev -- your_playtest_sub
```

This uploads a dev build to that sub and watches for changes.

**Keep this terminal open.** A quick **disconnected → connected** in CMD when you refresh Reddit is normal.

To stream **browser console errors** into CMD while debugging a blank embed, keep `npm run dev` running and open your **custom post** with `?playtest=witch-hunt-online` on the URL (the subreddit-only playtest link does **not** load the post embed). Example:

`https://www.reddit.com/r/PlayWitchHuntOnline/comments/1ymqbyq/witch_hunt_join_the_circle/?playtest=witch-hunt-online`

After CMD shows **connected** for that full URL, hard-refresh the post. You should see `[bundle-devvit-entries]` after each client rebuild and `default.js` ≈ **300KB** (not ~12KB with a separate `jsx-runtime.js`). A **grey blank** embed usually means playtest is not running (CMD closed) or you need a **new** post after upload—not a single disconnect while CMD still shows `Playtest ready`.

In Reddit:

1. **Create/open the game post** — see [CREATE-POST.md](./CREATE-POST.md) (mod menu **Create Witch Hunt Online post**; the `?playtest=` URL alone is not a game post).
   - First install creates one automatically.
   - If that post was **deleted**, mod menu → **Create Witch Hunt Online post** recreates it and opens the post (moderators only).
2. Open that **custom post** → splash (title + **Enter the circle**). The `?playtest=…` sub URL alone is not a game post.
3. **Enter the circle** → expanded game.
4. Exercise: display name, global chat bridge, take seat, lobby chat, ready, match flow.

If the embed is grey after upload: confirm CMD still says playtest is connected, `git pull` + rebuild, then create a **new** post (older posts keep old server snapshot).

### `Failed to prepare deployment for upgrade check`

Usually a Devvit CLI ↔ Reddit install mismatch (not your Vite build). From `packages/devvit-app`:

```bash
npx devvit whoami
npm run build
npx devvit playtest PlayWitchHuntOnline
```

If it keeps failing: stop playtest (Ctrl+C), then:

```bash
npx devvit logout
npx devvit login
npx devvit playtest PlayWitchHuntOnline
```

Still stuck: in [developers.reddit.com](https://developers.reddit.com) open app **witch-hunt-online** → remove the playtest install from **r/PlayWitchHuntOnline**, then run `npm run dev` again (fresh install).

Optional: set default sub in `devvit.json`:

```json
"dev": {
  "subreddit": "your_playtest_sub"
}
```

Then `npm run dev` with no argument uses that sub.

## 5. Ship to Devvit (after you are happy)

```bash
cd packages/devvit-app
npm run deploy
# later: npm run launch  # upload + devvit publish for review
```
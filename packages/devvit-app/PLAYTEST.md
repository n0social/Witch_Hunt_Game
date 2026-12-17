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

Windows (CMD), start in `Witch_Hunt_Game`:

```cmd
npm run build:devvit
cd packages\devvit-app
npm run dev
```

`npm audit` / `npm audit fix --force` are optional; do not run `--force` before playtest unless you accept breaking dependency bumps.

## 3. Log in to Devvit (once per machine)

```bash
cd packages/devvit-app
npx devvit login
npx devvit whoami
```

## 3b. Register the app with Reddit (once per machine / app name)

Playtest fails with **“Your app doesn't exist yet”** until Reddit knows the `name` in `devvit.json` (`witch-hunt`). From `packages/devvit-app`:

```bash
npx devvit init --force
```

Windows CMD:

```cmd
cd packages\devvit-app
npx devvit init --force
```

Or `npm run register-app` (runs **build first**, then `devvit init --force`). Complete any browser prompts.

If `init` says splash.html / game.html are missing, run `npm run build` once, then `npm run register-app` again.

## 4. Playtest on your sub

Default playtest sub is **`PlayWitchHuntOnline`** (`r/PlayWitchHuntOnline`) via `devvit.json` → `dev.subreddit`. Create that community on Reddit, mod it, keep it under 200 members for playtest.

Replace `your_playtest_sub` only if you use another sub — name **without** `r/` prefix:

```bash
cd packages/devvit-app
npm run dev -- your_playtest_sub
```

This uploads a dev build to that sub and watches for changes. In Reddit:

1. Open the sub → use mod menu **Create Witch Hunt post** (or install flow from README).
2. Open the post → **Enter the circle** on splash → expanded game.
3. Exercise: display name, global chat bridge, take seat, lobby chat, ready, match flow.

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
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

From the top of your clone:

```bash
bash scripts/devvit-smoke.sh
```

Or:

```bash
npm run build:devvit
npm test   # optional full monorepo tests
```

## 3. Log in to Devvit (once per machine)

```bash
cd packages/devvit-app
npx devvit login
npx devvit whoami
```

## 4. Playtest on your sub

Default playtest sub is **`WitchHunt`** (`r/WitchHunt`) via `devvit.json` → `dev.subreddit`. Create that community on Reddit (name has no spaces), mod it, keep it under 200 members for playtest.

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
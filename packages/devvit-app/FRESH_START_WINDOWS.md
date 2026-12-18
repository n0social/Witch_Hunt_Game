# Fresh Windows setup — Reddit playtest (latest branch)

Use this after deleting an old clone or starting on a new machine. **Reddit only** — not the witchhunt.duckdns website.

## 0. Prerequisites

- **Node.js 22+** (`node -v`)
- **Git**
- Reddit **developer** account + moderator on **r/PlayWitchHuntOnline** ([developers.reddit.com](https://developers.reddit.com))

---

## 1. Clone the repo (one time)

In CMD, pick a parent folder (e.g. `Documents`):

```cmd
cd C:\Users\YourName\Documents
git clone -b cursor/witch-hunt-docs-4676 https://github.com/n0social/Witch_Hunt_Game.git Witch_Hunt_Game
cd Witch_Hunt_Game
git log -1 --oneline
git rev-parse --short HEAD
```

You should be on branch **`cursor/witch-hunt-docs-4676`** with a recent commit (see [PR #1](https://github.com/n0social/Witch_Hunt_Game/pull/1)).

Install **all** workspace packages from the **Witch_Hunt_Game** folder (required for `@witch-hunt/shared`):

```cmd
npm install
npm run build -w @witch-hunt/shared
```

(`packages\devvit-app` `npm run build` also compiles shared automatically.)

---

## 2. Devvit login

```cmd
cd packages\devvit-app
npx devvit whoami
```

If that fails:

```cmd
npx devvit login
npx devvit whoami
```

---

## 3. Build (must pass debug checks)

```cmd
npm run build
```

**Required output** (do not start playtest without this):

```text
[WH-BUILD] @witch-hunt/devvit-app@0.1.0 git=...
[bundle-devvit-entries] WebView bundle OK ...
[WH-DEBUG-BUILD] All checks passed
```

If npm shows **`witch-hunt-online@0.0.0`**, run:

```cmd
npm run repair:package
npm install
npm run build
```

---

## 4. Register app with Reddit (one time per machine)

```cmd
npm run register-app
```

This builds, runs `devvit init --force`, then **restores** the correct `package.json`. Finish any browser prompts.

App slug: **`witch-hunt-online`**. Subreddit in config: **PlayWitchHuntOnline**.

---

## 5. Playtest (every coding session)

```cmd
npm run dev
```

Leave CMD open. When you see **`Playtest ready`**, open your **custom post** with playtest (create post first via mod menu — see [CREATE-POST.md](./CREATE-POST.md)):

```text
https://www.reddit.com/r/PlayWitchHuntOnline/comments/<post-id>/.../?playtest=witch-hunt-online
```

Example post (replace if you create a new one):

```text
https://www.reddit.com/r/PlayWitchHuntOnline/comments/1ymqbyq/witch_hunt_join_the_circle/?playtest=witch-hunt-online
```

Hard-refresh until CMD shows **connected** for that **full** URL. Look for `[WH-DEBUG]` lines in CMD.

---

## 6. Create the game post (moderator)

On **r/PlayWitchHuntOnline**: **Mod Tools** → **Create Witch Hunt Online post** (app menu, not Reddit’s normal “Create Post”).

---

## Quick checklist

| Step | Command | Success |
| --- | --- | --- |
| Clone | `git clone -b cursor/witch-hunt-docs-4676 ...` | On correct branch |
| Deps | `npm install` in Witch_Hunt_Game | No errors |
| Build | `cd packages\devvit-app` → `npm run build` | `[WH-DEBUG-BUILD] All checks passed` |
| Register | `npm run register-app` | Once; `whoami` works |
| Run | `npm run dev` | `Playtest ready`; package name `@witch-hunt/devvit-app` |

More detail: [DEBUG_CMD.md](./DEBUG_CMD.md), [WINDOWS_PLAYTEST.md](./WINDOWS_PLAYTEST.md).
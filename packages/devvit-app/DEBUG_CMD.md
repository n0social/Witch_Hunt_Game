# Windows CMD — pull the right build + read debug lines

Copy-paste **one block at a time** into **CMD** (not PowerShell unless you prefer it).

Expected **build** lines (after `npm run build` or each watch **Client rebuild**):

```text
[bundle-devvit-entries] inlined default.js + game.js (300KB default)
[WH-DEBUG-BUILD]      git commit on disk: <7-char sha>
[WH-DEBUG-BUILD] OK   default.js is single-file bundle (~300KB)
[WH-DEBUG-BUILD] All checks passed. Safe to npm run dev / playtest.
```

If you see **`[WH-DEBUG-BUILD] ERR`** or **`FAILED`**, fix that before playtest.

In the **browser embed** (with `?playtest=witch-hunt-online` on the **post** URL), Devvit streams console lines to CMD. Look for:

```text
[WH-DEBUG] boot { clientVersion, gitRev, ... }
[WH-DEBUG] react.mount.ok
```

Errors appear as `[WH-DEBUG] window.error` or `[WH-DEBUG] api.init.failed`.

---

## 1. Clone folder — sync branch

Adjust the first `cd` if your clone is not under `Documents`.

```cmd
cd C:\path\to\Witch_Hunt_Game
git fetch origin
git checkout cursor/witch-hunt-docs-4676
git pull origin cursor/witch-hunt-docs-4676
git log -1 --oneline
git rev-parse --short HEAD
```

Compare `git rev-parse` with the latest commit on [PR #1](https://github.com/n0social/Witch_Hunt_Game/pull/1). They should match after a good pull.

```cmd
npm install
```

---

## 2. Devvit app — build with debug checks

```cmd
cd packages\devvit-app
node -v
npx devvit whoami
npm run build
```

Confirm **`[WH-DEBUG-BUILD] All checks passed`**. Optional:

```cmd
type dist\client\wh-build-stamp.json
dir dist\client\default.js
```

`default.js` should be about **300,000** bytes.

---

## 3. Playtest (leave CMD open)

```cmd
npm run dev
```

When you see **`Playtest ready`**, open the **game post** with playtest (replace nothing if this is your post):

```text
https://www.reddit.com/r/PlayWitchHuntOnline/comments/1ymqbyq/witch_hunt_join_the_circle/?playtest=witch-hunt-online
```

Hard-refresh until CMD shows **connected** for that **full** URL. Watch CMD for `[WH-DEBUG]` lines.

---

## 4. One-shot helper (optional)

From `packages\devvit-app`:

```cmd
scripts\devvit-playtest-windows.cmd
```

---

## If you need a clean Reddit install

```cmd
cd packages\devvit-app
npm run build
npx devvit login
npm run dev
```

Uninstall the app from **r/PlayWitchHuntOnline** in [developers.reddit.com](https://developers.reddit.com) only if upgrade/install errors persist; then run `npm run dev` again and use mod menu **Create Witch Hunt Online post**.
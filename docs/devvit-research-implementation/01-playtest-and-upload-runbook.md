# Playtest and upload runbook

Step-by-step path that **worked** for Witch Hunt Online on Reddit Devvit Web (not the droplet website).

---

## Prerequisites

| Requirement | Why |
| --- | --- |
| Node **22+** | `engines` in `@witch-hunt/devvit-app`; Devvit tooling expects modern Node |
| `git clone` + `npm install` at **top-level clone** | Workspace dep `@witch-hunt/shared` must resolve |
| Reddit **developer** account | [developers.reddit.com](https://developers.reddit.com) |
| `devvit login` on the **same machine** that runs playtest | OAuth in browser; headless CI cannot playtest |
| Subreddit you **moderate**, **&lt;200 members** | Devvit playtest / private upload limit |
| App installed on that sub | Playtest flow installs development build; manual uninstall needs reinstall from developer portal |

Default sub in this repo: **`r/PlayWitchHuntOnline`** (`devvit.json` → `dev.subreddit`).

---

## Phase A — First-time machine setup

From the top-level clone:

```bash
npm install
npm run build -w @witch-hunt/shared    # optional; devvit build runs shared anyway
```

```bash
cd packages/devvit-app
npx devvit login
npx devvit whoami
```

**Register the app name with Reddit (once per machine / app slug):**

```bash
npm run register-app
```

What `register-app` does (important):

1. `npm run build` — produces `dist/client/splash.html` and `game.html` **before** the CLI touches `devvit.json` paths.
2. `devvit init --force` — registers **`witch-hunt-online`** from `devvit.json` with Reddit.
3. `npm run repair:package` — restores monorepo `package.json` because `devvit init` overwrites it with a template (`witch-hunt-online@0.0.0`).

**Never** run bare `npx devvit init --force` before a successful Vite build — the CLI errors on missing `splash.html` / `game.html`.

If playtest says **“Your app doesn't exist yet”**, you skipped `register-app`.

---

## Phase B — Build gate (every time)

```bash
cd packages/devvit-app
npm run build
```

Required tail output:

```text
[WH-BUILD] @witch-hunt/devvit-app@0.1.0 git=<sha> …
[bundle-devvit-entries] WebView bundle OK …
[WH-DEBUG-BUILD] All checks passed. Safe to npm run dev / playtest.
```

`default.js` and `game.js` should each be **~300 KB** (single IIFE), not ~12 KB split chunks.

CI equivalent (no Reddit):

```bash
npm run devvit:smoke          # from top-level clone
npm run devvit:audit          # from top-level clone — adds audit + tests
```

---

## Phase C — Playtest loop (daily development)

```bash
cd packages/devvit-app
npm run dev
```

`npm run dev` = **`npm run build && devvit playtest`**. The playtest process watches; client rebuilds run `vite build --watch` when configured via `devvit.json` `scripts.dev` → `build:watch`.

**Leave the terminal open.** Closing it drops the playtest tunnel → **grey / blank embed**.

When Reddit is ready:

```text
Playtest ready
```

### Correct URL shape

| URL | Works for game? |
| --- | --- |
| `https://www.reddit.com/r/PlayWitchHuntOnline/comments/<id>/<title>/` **+** `?playtest=witch-hunt-online` | **Yes** — custom **post** + playtest query |
| `https://www.reddit.com/r/PlayWitchHuntOnline/?playtest=witch-hunt-online` | **No** — sub feed only, not an embed post |

Hard-refresh the **post** until CMD logs **connected** for that **full** URL. Brief **disconnected → connected** on refresh is normal.

### Create the custom post

Playtest does **not** create a feed post by itself. As mod:

1. **Mod Tools** (or installed-apps menu)
2. **Create Witch Hunt Online post**

See [CREATE-POST.md](../../packages/devvit-app/CREATE-POST.md). First **onAppInstall** may also create a welcome post.

Override playtest sub:

```bash
npm run dev -- YourOtherSubName    # no r/ prefix
# or
npm run devvit:playtest -- r/YourOtherSub   # from top-level clone after build:devvit
```

Set default in `devvit.json`:

```json
"dev": { "subreddit": "YourOtherSubName" }
```

---

## Phase D — Upload and publish

| Goal | Command | Review? |
| --- | --- | --- |
| Private version bump | `npm run deploy` → `devvit upload` | No |
| Player-facing release | `npm run launch` → `upload` + `devvit publish` | Yes (~1–2 business days typical) |

Always **build first** (scripts do this automatically). Note the version string the CLI prints after upload.

Player/moderator-facing **[packages/devvit-app/README.md](../../packages/devvit-app/README.md)** is required for publish.

Changing `devvit.json` **permissions** (e.g. new `http.domains`) needs **re-upload / playtest** and may trigger **longer review** on publish.

---

## Phase E — After code changes on Reddit

1. Save code → wait for CMD **client rebuild** + `[bundle-devvit-entries]`.
2. Confirm `[WH-DEBUG-BUILD] All checks passed`.
3. Hard-refresh post (`?playtest=witch-hunt-online`).

If the embed still shows **old behavior** (especially server logic): create a **new** custom post via mod menu. Old posts can retain an older server snapshot.

---

## Windows CMD

Use [FRESH_START_WINDOWS.md](../../packages/devvit-app/FRESH_START_WINDOWS.md) and [DEBUG_CMD.md](../../packages/devvit-app/DEBUG_CMD.md), or:

```cmd
packages\devvit-app\scripts\devvit-playtest-windows.cmd
```

Same gates: `[WH-BUILD]`, `[WH-DEBUG-BUILD] All checks passed`, then `npm run dev`.
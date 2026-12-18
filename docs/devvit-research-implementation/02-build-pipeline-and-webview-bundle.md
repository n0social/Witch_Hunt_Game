# Build pipeline and Reddit WebView bundle

Why the Devvit client build is **not** stock Vite output, and what must pass before upload.

---

## Monorepo layout

```
packages/
  shared/          → @witch-hunt/shared (MatchEngine, protocol, chat validation)
  devvit-app/      → @witch-hunt/devvit-app (Reddit-only client + server)
    devvit.json    → post + server entrypoints, permissions, CLI scripts
    src/client/    → splash.tsx, game.tsx (Vite entries)
    src/server/    → Hono /api on @devvit/web/server
    dist/client/   → uploaded static (HTML + IIFE JS + assets)
    dist/server/   → index.cjs bundle
```

Top-level `package.json` scripts:

| Script | Action |
| --- | --- |
| `npm run build:devvit` | `shared` + `devvit-app` build |
| `npm run devvit:smoke` | `scripts/devvit-smoke.sh` — build + types, no login |
| `npm run devvit:audit` | `debug:audit` in devvit-app |
| `npm run devvit:playtest` | `build:devvit` then `dev run dev` in workspace |

---

## `devvit.json` build hooks (critical)

```json
"scripts": {
  "dev": "npm run build:watch",
  "build": "node scripts/devvit-playtest-build.mjs"
}
```

`devvit-playtest-build.mjs` runs **`npm run build`** in `packages/devvit-app`, **not** bare `vite build`.

**Why:** In a monorepo, hoisted **Vite 5** at the workspace top level can be picked up if the CLI invokes `vite` directly. The app pins **Vite 8.4.2** locally and must use its `vite.config.ts` + `@devvit/start/vite` plugin.

---

## Vite pipeline (single app build)

`npm run build` inside `devvit-app`:

1. `prebuild` → `print-build-banner.mjs` + `assert-monorepo-build.mjs` (fails if `devvit init` clobbered `package.json`)
2. `build:shared` → compile `@witch-hunt/shared` to `../shared/dist`
3. `copy:teen-sprites` → day sprites into `public/assets/teens` for upload
4. `vite build` with plugins:
   - `@vitejs/plugin-react`
   - `devvit()` from `@devvit/start/vite` — emits `splash.html`, `game.html`, server bundle
   - `bundleDevvitEntriesPlugin()` — post-process client for Reddit WebView

Alias: `@witch-hunt/shared` → `../shared/dist/index.js` when present.

---

## WebView constraints (why we esbuild again)

Reddit’s **inline / expanded WebView** is not a full modern browser tab:

- Avoid **ESM `type="module"`** entry scripts in uploaded HTML.
- Avoid **absolute** `/default.js` URLs — use **relative** `./default.js`.
- Avoid **extra chunks** (`jsx-runtime.js`, `match-audio.js`) — secondary files often fail to load in embed.
- **Inline CSS** in HTML (`<style id="wh-inline-styles">`) — external stylesheet + crossorigin links were unreliable.

### `bundle-devvit-entries.mjs` (post-Vite)

After each Vite emit (including `--watch`):

1. For `default.js` and `game.js`, if too small or still importing chunks → **esbuild** bundle to **IIFE**, `platform: browser`, target es2020.
2. Patch `splash.html` / `game.html`: strip modulepreload, strip module scripts, inject deferred `./default.js` or `./game.js`, inline CSS.
3. Delete orphan chunk files under `dist/client/`.

### `verify-devvit-build.mjs`

Emits `[WH-DEBUG-BUILD]` lines and **exits 1** on failure. Checks include:

| Check | Threshold / rule |
| --- | --- |
| `splash.html`, `game.html` | Exist |
| `default.js`, `game.js` | ≥ 200 KB each, no top-level `import`, no chunk imports |
| `splash.html` | `defer ./default.js`, inlined CSS, no `type="module"` |
| Orphans | `jsx-runtime.js`, `match-audio.js` must **not** exist |

Stamp: `dist/client/wh-build-stamp.json` (git rev) for debugging “which build is on Reddit”.

---

## `devvit init` and `package.json` repair

`devvit init --force` replaces `package.json` with Reddit’s template (`witch-hunt-online@0.0.0`, wrong scripts).

**Fix:** `npm run repair:package` copies `scripts/devvit-package.template.json` back.

`register-app` runs repair automatically after init.

`assert-monorepo-build.mjs` fails fast if `name !== @witch-hunt/devvit-app` or `prebuild` banner script is missing.

---

## Uploaded artifact map (`devvit.json`)

| Config | Path |
| --- | --- |
| `post.dir` | `dist/client` |
| `post.entrypoints.default` | inline `splash.html` |
| `post.entrypoints.game` | `game.html` (expanded gameplay) |
| `server.dir` | `dist/server` |
| `server.entry` | `index.cjs` |
| Bundle size limit (platform) | **32 MB** total — watch teen sprites + audio |

Marketing icon: `assets/icon.png` (from pipeline `npm run render-icon`).

---

## UI lab (not uploaded to Reddit)

Separate Vite config `vite.ui-lab.config.ts` → `dist-ui-lab/`, deployed to droplet at `/devvit-ui-lab/` via `scripts/deploy/push-devvit-ui-lab.sh` for **layout experiments** at Devvit widths. Not part of `devvit upload` artifact.

See [DEVVIT_UI_LAB.md](../../packages/devvit-app/DEVVIT_UI_LAB.md).

---

## Debugging build vs runtime

| Layer | Tag | Where |
| --- | --- | --- |
| Build | `[WH-BUILD]`, `[WH-DEBUG-BUILD]` | Local CMD / CI |
| Client runtime | `[WH-DEBUG]` | Playtest CMD (from browser console) |
| Server runtime | `[WH-DEBUG-SERVER]` | Playtest CMD |

Event catalog: [DEBUG_PLAYTEST.md](../../packages/devvit-app/DEBUG_PLAYTEST.md).
# Devvit research — implementation record (Witch Hunt Online)

**Purpose:** Capture how we actually got **Reddit Devvit playtest and upload** working in this monorepo, including every recurring failure mode, so the next **mini-game / ladder** rewrite does not rediscover the same platform and tooling issues.

**Audience:** Anyone scaffolding a new Devvit package or wiping and rebuilding `packages/devvit-app`.

**Related (platform theory, not step-by-step):** [devvit-reddit-games-packaging.md](../research/devvit-reddit-games-packaging.md)

**Living code (reference until you replace it):** [`packages/devvit-app`](../../packages/devvit-app/)

**Product direction for the rewrite:** [LADDER_CLIENT.md](../../packages/devvit-app/LADDER_CLIENT.md) — Reddit as teaser → full game on the web; not pixel-parity with `packages/client`.

---

## Document map

| Doc | Contents |
| --- | --- |
| [01-playtest-and-upload-runbook.md](./01-playtest-and-upload-runbook.md) | Commands that work end-to-end: login → register → build → playtest → upload → publish |
| [02-build-pipeline-and-webview-bundle.md](./02-build-pipeline-and-webview-bundle.md) | Monorepo Vite 8, `@devvit/start`, IIFE bundling, `[WH-DEBUG-BUILD]` gates |
| [03-failures-and-fixes.md](./03-failures-and-fixes.md) | Symptoms → causes → fixes (blank embed, “app doesn’t exist”, init overwrites, upgrade check, posts, HTTP fetch) |
| [04-what-we-shipped-in-code.md](./04-what-we-shipped-in-code.md) | Snapshot of the current app: entrypoints, APIs, bridge, transport — safe to delete later, useful for porting pieces |
| [05-mini-game-reboot-notes.md](./05-mini-game-reboot-notes.md) | What to keep vs discard when wiping the Devvit UI for the mini-game |

---

## One-page success path (verified)

Prerequisites: **Node 22+**, Reddit developer account, a **moderated subreddit under 200 members** (default in repo: **r/PlayWitchHuntOnline**).

```bash
# Top-level clone (Witch_Hunt_Game/)
npm install
npm run build:devvit          # or: npm run devvit:smoke (CI-safe, no login)

cd packages/devvit-app
npx devvit login && npx devvit whoami
npm run register-app          # once per machine: build + devvit init --force + repair package.json
npm run build                 # must end with [WH-DEBUG-BUILD] All checks passed
npm run dev                   # build + devvit playtest (leave terminal open)
```

On Reddit (as mod): **Mod Tools → Create Witch Hunt Online post** — not a normal text post, not only `?playtest=` on the sub URL.

Open the **post** with `?playtest=witch-hunt-online` appended, hard-refresh until CMD shows **connected** for that full URL.

Ship without review (private upload): `npm run deploy` (`devvit upload`).  
Ship to players: `npm run launch` (`upload` + `devvit publish`).

---

## Repo constants (do not guess)

| Item | Value |
| --- | --- |
| Reddit app slug (`devvit.json` → `name`) | **`witch-hunt-online`** |
| NPM package name | **`@witch-hunt/devvit-app`** |
| Devvit CLI / `@devvit/web` pin | **0.15.7** |
| Client artifacts | `dist/client/splash.html`, `game.html`, `default.js`, `game.js` |
| Server artifact | `dist/server/index.cjs` |
| Default playtest sub | `PlayWitchHuntOnline` (`devvit.json` → `dev.subreddit`) |
| Canonical web origin (bridge) | `https://witchhuntonline.duckdns.org` (also legacy `witchhunt.duckdns.org` in allowlist) |

---

## Local QA without Reddit

```bash
npm run devvit:audit    # monorepo: build + verify bundle + vitest
```

See also [`DEVVIT_QA.md`](../../packages/devvit-app/DEVVIT_QA.md).

---

## Package-local docs (still valid)

These stay next to the app; this folder is the **consolidated implementation journal**:

- [PLAYTEST.md](../../packages/devvit-app/PLAYTEST.md) — moderator playtest steps
- [CREATE-POST.md](../../packages/devvit-app/CREATE-POST.md) — custom post vs `?playtest=` URL
- [DEBUG_CMD.md](../../packages/devvit-app/DEBUG_CMD.md) — Windows CMD + `[WH-DEBUG-BUILD]` lines
- [DEBUG_PLAYTEST.md](../../packages/devvit-app/DEBUG_PLAYTEST.md) — runtime debug tags in playtest CMD
- [REDDIT_FETCH.md](../../packages/devvit-app/REDDIT_FETCH.md) — HTTP domain approval for global chat bridge
- [FRESH_START_WINDOWS.md](../../packages/devvit-app/FRESH_START_WINDOWS.md) — clean machine checklist
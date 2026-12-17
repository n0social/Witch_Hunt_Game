# Failures and fixes (implementation journal)

Symptoms we hit repeatedly while getting **witch-hunt-online** onto Reddit, with fixes that worked.

---

## Registration and CLI

| Symptom | Cause | Fix |
| --- | --- | --- |
| **Your app doesn't exist yet** | Reddit never registered `devvit.json` → `name` | `cd packages/devvit-app && npm run register-app` (build **before** `devvit init`) |
| **`devvit init` missing file** for `splash.html` / `game.html` | Init before Vite build | Run `npm run build` first, or use `register-app` |
| Build shows **`witch-hunt-online@0.0.0`**, no `[WH-BUILD]` | `devvit init` overwrote `package.json` | `npm run repair:package`, `npm install`, `npm run build` |
| `[WH-BUILD] ERROR: Wrong package.json` | Same clobber; or wrong clone path | `repair:package` or git restore paths in [DEBUG_CMD.md](../../packages/devvit-app/DEBUG_CMD.md) |
| **`Failed to prepare deployment for upgrade check`** | CLI session vs install mismatch | `npx devvit whoami`, rebuild, `npx devvit playtest PlayWitchHuntOnline`; if stuck: `logout` / `login`; remove playtest install on sub in developer portal and `npm run dev` again |

---

## Build output / WebView

| Symptom | Cause | Fix |
| --- | --- | --- |
| `[WH-DEBUG-BUILD] default.js too small` (~12 KB) | Vite split chunks; bundler not finished | Wait for watch rebuild; confirm `[bundle-devvit-entries] WebView bundle OK`; do not playtest until **All checks passed** |
| `default.js still imports split chunks` | esbuild step skipped or failed | Fix vite plugin errors; run `npm run build` clean |
| `splash.html still uses module script` | Old dist or bundle patch failed | Delete `dist/client`, rebuild |
| **Grey / blank embed** | Playtest CMD closed; wrong URL; stale post | Keep `npm run dev` open; use **post** URL + `?playtest=witch-hunt-online`; hard-refresh; **new mod-menu post** after server changes |
| Embed loads but **no `[WH-DEBUG] boot`** | Not on playtest tunnel | Append `?playtest=witch-hunt-online` to **post** URL, not sub-only URL |
| **Broken seat images** | Wrong asset paths in bundle | `[WH-DEBUG] sprite.img.fail` — verify `copy:teen-sprites` and relative `./assets/teens/` in dist |

---

## Reddit community / posts

| Symptom | Cause | Fix |
| --- | --- | --- |
| No game in feed after playtest | No custom post created | Mod menu → **Create Witch Hunt Online post** ([CREATE-POST.md](../../packages/devvit-app/CREATE-POST.md)) |
| Normal **Create Post** doesn't work | Devvit needs **custom post** type | Use app mod menu item, not text/link post |
| Mod menu missing | App not installed / not mod | Install from developers.reddit.com; must be mod on sub |
| **Archived subreddit** | Reddit restricts mod tools | Unarchive in community settings or use another &lt;200 member test sub |
| Deleted only post | Nothing to open | Mod menu recreates post |
| Sub &gt;200 members | Playtest not allowed on that sub | Use smaller mod sub or approved publish flow |

---

## Runtime / server

| Symptom | Cause | Fix |
| --- | --- | --- |
| **Global chat empty**; `PERMISSION_DENIED: HTTP request to domain: witchhunt…` | Personal domain not **approved** by Reddit for HTTP fetch | Expected until approval in developer settings ([REDDIT_FETCH.md](../../packages/devvit-app/REDDIT_FETCH.md)); **match chat in-post still works** |
| Changed `http.domains` in `devvit.json` | Old install without permission | Re-upload / playtest; publish may need re-review |
| `globalChatAvailable: false` in `/api/init` | Bridge disabled via env or denial | Set server env `WITCH_HUNT_WEB_ORIGIN`; wait for domain approval |
| Stuck in lobby / no deal | Redis / realtime / client state | `[WH-DEBUG-SERVER]` + client `match.ready.fail`; see DEBUG_PLAYTEST checklist |
| Old rules after deploy | Post tied to old server snapshot | **New** custom post |

---

## Environment and monorepo

| Symptom | Cause | Fix |
| --- | --- | --- |
| `@witch-hunt/shared` not found | `npm install` only in `devvit-app` | Install at **top-level clone** |
| Wrong Vite / wrong bundle | CLI `scripts.build` not monorepo script | Keep `devvit.json` `build` → `devvit-playtest-build.mjs` → `npm run build` |
| CI can't playtest | No `devvit login` in CI | Use `npm run devvit:smoke` / `devvit:audit` only |

---

## Playtest CMD hygiene

1. One playtest terminal per machine per app slug (avoid fighting processes).
2. After `git pull`, run `npm run build` before trusting embed.
3. Compare `git rev-parse --short HEAD` with `[WH-DEBUG] boot` `gitRev` in CMD when debugging “wrong version live”.

---

## When to escalate to Reddit / r/Devvit

- HTTP fetch approval stuck beyond stated SLA
- Playtest install broken across logout/login and fresh sub install
- Platform errors with no local build failures and clean `[WH-DEBUG-BUILD]`

Keep CLI on pin **0.15.7** unless intentionally upgrading (re-test full bundle pipeline).
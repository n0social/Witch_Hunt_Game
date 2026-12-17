# Mini-game reboot notes

Sky’s direction: **wipe the slate** on the current full-table Devvit client and ship a **mini-game / ladder** on Reddit that points to the full site. This doc says what to **reuse** from the research so upload still works.

**Mini-game design (Graveyard Run sidescroller):** [docs/minigame/](../minigame/) — controls, boss, level layout, art pipeline (tiles vs long image).

---

## Do not rediscover

| Keep / copy | Why |
| --- | --- |
| [02-build-pipeline-and-webview-bundle.md](./02-build-pipeline-and-webview-bundle.md) | IIFE + HTML patching is mandatory for Reddit WebView |
| `scripts/bundle-devvit-entries.mjs`, `verify-devvit-build.mjs`, `vite-bundle-devvit-entries.ts` | Proven gate before upload |
| `assert-monorepo-build.mjs`, `repair:package`, `register-app` flow | Survives `devvit init` footguns |
| `devvit.json` structure (post dir, server entry, permissions) | Same platform contract |
| [03-failures-and-fixes.md](./03-failures-and-fixes.md) | Playtest URL, custom post, blank embed, HTTP fetch approval |
| `@witch-hunt/shared` dependency | One rules engine for web + Reddit |
| UI lab on droplet (`/devvit-ui-lab/`) | Compose mini-game layouts outside Reddit before bundling |

---

## Safe to replace

| Area | Current | Mini-game direction |
| --- | --- | --- |
| Client screens | Full arrival / lobby / 8p match UI | Teaser + optional light interact + **CTA to web** ([LADDER_CLIENT.md](../../packages/devvit-app/LADDER_CLIENT.md)) |
| `game.tsx` flow | Three-screen full match | Shorter funnel; may drop expanded match entirely at first |
| Asset weight | 96 teen sprites in bundle | Minimal art for teaser; watch **32 MB** cap |
| Server routes | Full lobby seal + engine | Maybe Redis-less teaser first; add match only if in-post play stays in scope |

---

## Suggested scaffold steps (next implementation)

1. **New Vite entries** (or rename): e.g. `teaser.html` / `mini.html` — update `devvit.json` `post.entrypoints` accordingly.
2. Keep **one IIFE per entry** — run existing verify script against new JS names if you add files (extend `KEEP_JS` in `bundle-devvit-entries.mjs`).
3. `npm run build` → **All checks passed** before any `devvit playtest`.
4. `npm run register-app` only if creating a **new** Reddit app slug; same slug can keep `witch-hunt-online`.
5. Playtest on **r/PlayWitchHuntOnline** with **new post** after changing server or entrypoints.
6. Document new entrypoint names in this folder when they change.

---

## Product guardrails (platform)

From [devvit-reddit-games-packaging.md](../research/devvit-reddit-games-packaging.md):

- Primary loop should **not** be “only playable on external site” — teaser + meaningful in-post moment + CTA is the documented pattern.
- No browser WebSocket to droplet; optional **server** HTTP bridge only with allowlisted domains + Reddit approval.
- Playtest iteration is fast; **publish** is slow — batch player-facing releases.

---

## Open items carried from full client

| Item | Status |
| --- | --- |
| HTTP fetch approval for `witchhuntonline.duckdns.org` | May still be pending in developer portal — global chat bridge only |
| Canonical web URL in CTA | `https://witchhuntonline.duckdns.org` |
| UTM / subreddit context on web link | Not implemented; add when mini-game ships |

---

## Checklist before first playtest of mini-game

- [ ] `devvit.json` entry HTML paths exist after build
- [ ] `[WH-DEBUG-BUILD] All checks passed`
- [ ] `register-app` / `whoami` OK
- [ ] Mod menu creates **custom** post
- [ ] Post URL includes `?playtest=witch-hunt-online`
- [ ] CMD shows `[WH-DEBUG] boot` after refresh
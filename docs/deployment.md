# Witch Hunt — Deployment & ship checklist

Runbooks for **local dev**, **staging**, and **production**, plus **Facebook Instant Games** and **Reddit Devvit** integration steps (documentation only — no SDK implementation in this repo task).

**See also:** [packaging-and-build.md](./packaging-and-build.md) · [architecture.md](./architecture.md) · [release-engineering.md](./release-engineering.md) · [platform.md](./platform.md)

---

## Ship checklist (v1)

### Gameplay & server

- [ ] `npm test` green on release branch
- [ ] 8-tab smoke on staging ([Local dev](#local-dev) procedure on staging URLs)
- [ ] All 8p cantor flow: Lobby → Deal → Night1 → Day → win path
- [ ] Reconnect restores seat + private role UI
- [ ] Public payloads never leak foreign `role_id` (review + test)

### Platform

- [ ] Auth: platform token → server session → `join.playerToken` validated
- [ ] CORS + WSS allowlist for platform origins and API domain
- [ ] Facebook: domain allowlisted in Instant Games dashboard; SignedPlayerInfo verify
- [ ] Reddit: chosen stack (Devvit vs OAuth web) documented in app config

### Ops

- [ ] `/health` monitored
- [ ] Logs aggregated; match errors alertable
- [ ] Secrets in store (not in git)
- [ ] Rollback procedure exercised once on staging ([release-engineering.md](./release-engineering.md))

### Art (external)

- [ ] Pixel Lab sprites wired per [implementation.md](./implementation.md#pixel-lab-asset-integration)
- [ ] FB/Reddit store assets meet platform size/format rules

---

## Per-environment matrix

| Concern | Local dev | Staging | Production |
| --- | --- | --- | --- |
| **Client URL** | `http://localhost:5173` | `https://staging-game.*` | CDN / IG hosting |
| **API URL** | `http://localhost:8787` | `https://staging-api.*` | `https://api.*` |
| **WSS** | `ws://localhost:8787/ws` | `wss://staging-api.*/ws` | `wss://api.*/ws` |
| **Auth** | Query `playerId` | Test platform app + tokens | Live FB/Reddit apps |
| **Matchmaking** | `dev-lobby` | Queue + invite codes | Same |
| **Data** | In-memory | Optional Redis | Redis + Postgres when needed |

---

## Local dev

**Canonical steps:** [implementation.md § Run locally](./implementation.md#run-locally)

```bash
npm install
npm run build -w @witch-hunt/shared
npm run dev
```

1. Open **8 tabs** with unique `?playerId=` and `?name=`.
2. Each tab: **Ready**.
3. Verify **Deal** and night/day loop.

**Optional:** `MATCH_ID=my-test npm run dev:server` for isolated room id.

---

## Staging runbook

1. **Build** artifacts per [packaging-and-build.md](./packaging-and-build.md).
2. **Deploy client** to staging CDN (or private bucket + auth).
3. **Deploy server** container/VM with staging secrets (`JWT_SECRET`, `FB_APP_SECRET` test app).
4. Set `VITE_WS_URL` / `VITE_API_URL` at client build to staging API.
5. **Smoke:** 8 browsers → full match; check logs for errors.
6. **Platform test apps:** point FB/Reddit dev apps at staging URLs.

---

## Production runbook

1. Tag release `vX.Y.Z` ([release-engineering.md](./release-engineering.md)).
2. CI builds and uploads client + server images.
3. **Promote** server with rolling deploy (drain old workers per [server-operations.md](./server-operations.md#graceful-shutdown)).
4. **Invalidate** CDN cache for `index.html` (keep hashed assets immutable).
5. Upload **Facebook Instant** bundle if client changed (Meta review cycle).
6. Submit **Reddit** app update if Devvit package changed.
7. Post-deploy: 8-tab smoke on production; watch error rate 30 min.

**Rollback:** redeploy previous server image; repoint client build artifact previous version; FB may require re-upload of prior bundle.

---

## Facebook Instant Games path

**Do not implement SDK in this doc task** — integration outline for engineers.

### Architecture

- **Hosted on Meta:** minified `packages/client/dist` + thin `embed-facebook` loader.
- **Hosted on you:** Node match server (`api` domain).

Reference: [design/references/social-games-platform.md § Facebook](./design/references/social-games-platform.md#1-facebook--meta-social-games)

### Integration steps

1. **Create** Meta app with **Instant Games** product; complete **Approved Partner** / quality requirements for your ship window.
2. **Upload** client zip via Instant Games hosting; set **SDK version** (Zero Permissions / v8+ per current Meta policy).
3. **Allowlist** backend domain for `XMLHttpRequest` and **WebSocket** in IG settings.
4. **Client boot:** `FBInstant.initializeAsync()` → `startGameAsync()` (in future `packages/embed-facebook`).
5. **Identity:** `getSignedPlayerInfoAsync()` → POST to your `POST /v1/auth/facebook` → receive **game session JWT**.
6. **Lobby invite:** `inviteAsync({ data: { matchId } })`; entry via `FBInstant.getEntryPointData()`.
7. **Game connect:** mount same client as web; WebSocket to `wss://api.../ws`; `join` with `playerToken` = server-issued JWT or signed payload.

### OAuth / token pointers

| Concern | Pointer |
| --- | --- |
| Signed player info | [FBInstant SignedPlayerInfo](https://developers.facebook.com/docs/games/instant-games/sdk/fbinstant7.0/) |
| Server HMAC verify | App Secret; reject stale `issued_at` |
| Zero Permissions | [Network Enabled Zero Permissions FAQ](https://developers.facebook.com/docs/games/build/instant-games/network-enabled-zero-permissions/faq/) |

### What Witch Hunt repo must expose

| Surface | Requirement |
| --- | --- |
| **Embed entry** | `index.html` callable from IG iframe |
| **CORS** | API allows IG origin where needed for REST auth |
| **WSS** | TLS cert valid; IG allowlisted host |
| **Health** | `/health` for ops |

Stub: [packages/embed-facebook/README.md](../packages/embed-facebook/README.md)

---

## Reddit Devvit path

Reddit can embed a mini-game via **Devvit** (blocks, posts) or drive users to an **external HTTPS** client with **Reddit OAuth**.

### Recommended split for realtime WS

- **Devvit:** discovery UI (post, “Play” button, leaderboard shell, subreddit install).
- **Match server:** **external URL** (same as FB) — Devvit serverless is poor fit for persistent 8-player WS rooms.

Reference: [design/references/social-games-platform.md § Reddit](./design/references/social-games-platform.md) (Reddit section)

### Integration steps

1. **Create** Reddit app / Devvit project per [Reddit for Developers](https://developers.reddit.com/).
2. **Choose v1 UX:**
   - **A)** Devvit block opens **webview** or outbound link to `https://game.../play?...`
   - **B)** Devvit custom post with inline canvas (heavier; still uses external WSS for authority)
3. **Identity:** Reddit OAuth code flow → your `POST /v1/auth/reddit` → game session JWT.
4. **Community lobbies:** mod thread posts **join code**; deep link `?lobby=` resolved by matchmaker API.
5. **CORS/WSS:** allow Reddit web origins used by embed.

### OAuth pointers

| Concern | Pointer |
| --- | --- |
| OAuth2 | Reddit app type **web** / **installed** per surface |
| User id | Map `sub` / Reddit user id → `accountId` |
| Token refresh | Server-side; short-lived access to Reddit API if needed for profile name only |

### What Witch Hunt repo must expose

| Surface | Requirement |
| --- | --- |
| **Play URL** | Stable HTTPS route with query params for lobby |
| **CORS** | Staging/prod Reddit origins |
| **WSS** | Same API host as Facebook |
| **No secrets in client** | OAuth client secret server-only |

Stub: [packages/embed-reddit/README.md](../packages/embed-reddit/README.md)

---

## TLS, CORS, and WebSocket checklist

| Check | Action |
| --- | --- |
| TLS 1.2+ on API | Required for platform trust |
| `wss://` only in prod client env | No mixed content in iframe |
| `Access-Control-Allow-Origin` | Explicit origins — not `*` with credentials |
| WS upgrade | Load balancer supports sticky sessions |
| HSTS | Optional on API host |

---

## Post-launch monitoring

- Match completion rate, lobby abandon rate
- WS disconnect rate during vote/night
- Auth failure rate (bad signatures)
- p95 API latency for join/session

See [server-operations.md § Health](./server-operations.md#health--readiness).
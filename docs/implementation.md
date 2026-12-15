# Witch Hunt — Engineering implementation (v1 scaffold)

Sprites and night transforms ship via **Pixel Lab** (external art). This repo runs **server-authoritative** matches with a **stub client** (colored circles + `teen_id` labels). See [platform.md](./platform.md) for Facebook/Reddit embed hooks.

---

## Repository layout

```text
witch-hunt/
├── package.json              # npm workspaces root
├── packages/
│   ├── shared/               # Types, deck constants, match engine, wire protocol
│   ├── server/               # Node WebSocket match server
│   ├── client/               # Vite + TS dev shell
│   ├── embed-facebook/       # Stub — Instant Games adapter (README only)
│   └── embed-reddit/         # Stub — Reddit/Devvit adapter (README only)
├── docs/                     # Game design + ship/ops authority
└── assets/                   # Reference art; Pixel Lab exports land under assets/teens, assets/roles
```

| Package | Responsibility |
| --- | --- |
| `@witch-hunt/shared` | `role_id` / `teen_id` constants, win/parity, `MatchEngine` state machine, JSON protocol types |
| `@witch-hunt/server` | `/ws` connections, per-match `MatchRoom`, public vs **private** payloads |
| `@witch-hunt/client` | Phase HUD, Cantor log, circle stub, night/day intent (no platform SDK yet) |

---

## Run locally

```bash
npm install
npm run build -w @witch-hunt/shared   # first time / after shared changes
npm run dev                           # server :8787 + client :5173
```

Open multiple tabs with different query params, e.g.:

- `http://localhost:5173/?name=Sky&playerId=p0`
- `http://localhost:5173/?name=Alex&playerId=p1`

Repeat until **8** players tap **Ready** → **Deal** → Night 1.

### Environment variables

| Variable | Default | Package |
| --- | --- | --- |
| `PORT` | `8787` | server |
| `MATCH_ID` | `dev-lobby` | server |
| `VITE_WS_URL` | proxy `/ws` → server | client |

### Scripts

| Script | Action |
| --- | --- |
| `npm test` | Vitest — shared match loops |
| `npm run build` | shared → server → client |
| `npm run dev:server` / `dev:client` | Run one side |

---

## Phase diagram (implemented)

```mermaid
stateDiagram-v2
  [*] --> Lobby
  Lobby --> Night: 8/8 ready → Deal
  Night --> Dawn: resolve night
  Dawn --> Day: no win
  Day --> Night: vote resolved
  Dawn --> Ended: win
  Day --> Ended: win
  Night --> Ended: win after dawn
```

**Night 1:** `coven_meet` step only — **no kill**.  
**Night 2+:** Sister protect → Coven majority kill → Seer peek (wake order per [gameplay.md](./gameplay.md); v1 deck subset only).

---

## Wire protocol (summary)

Defined in `packages/shared/src/protocol.ts`.

| Client → server | Purpose |
| --- | --- |
| `join`, `ready` | Lobby |
| `night_action` | `{ pass }` or `{ target seatIndex }` for open step |
| `day_vote` | Execute vote (locked on submit) |
| `chat` | Stub log line |

| Server → client | Audience |
| --- | --- |
| `state_snapshot` | **Public** — seats with `teen_id`, never living `role_id` |
| `private_state` | **Owner only** — `role_id`, legal targets, Seer result, Coven ally seat indices |
| `cantor_line`, `phase_tick`, `error` | All |

Anti-leak rule: other players’ roles and night targets **must not** appear in broadcast payloads (enforced in `MatchRoom.buildPrivate` / `buildPublic`).

---

## Stubbed vs complete (v1 scaffold)

| Area | Status |
| --- | --- |
| 8-seat lobby + deal (v1 deck + distinct teens) | **Complete** |
| Night steps (herbalist, coven meet/kill, seer) | **Complete** (auto-advance simplified) |
| Dawn deaths + role reveal | **Complete** |
| Day discussion timer | **Stub** (timer fires → vote phase) |
| Day vote + Vendetta tie | **Complete** |
| Win detection | **Complete** |
| Elder 2× vote, other roles | **Not in v1 deck** |
| Platform OAuth / FB-R embed | **Documented only** — see below |
| Sprites / silhouettes / role transforms | **Stub UI** — Pixel Lab |

---

## Pixel Lab asset integration

Expected keys (see `packages/shared/src/constants.ts`):

| Key | Path pattern |
| --- | --- |
| Day teen | `assets/teens/{t01..t12}_day.png` |
| Night silhouette | `assets/teens/{t01..t12}_night.png` |
| Role night skin | `assets/roles/{role_id}_night.png` |

Client swap point: `packages/client/src/main.ts` → `renderCircle()` — replace arc fill with textured sprites keyed by `teen_id`; owner-only `role_id` night skin during private action window ([rules.md](./rules.md#online-night--role-transforms-private-views)).

---

## Platform embed entrypoints (not implemented)

| Surface | Hook |
| --- | --- |
| **Facebook** | Load built client from `packages/client/dist` in iframe; map `signed_request` → `playerToken` on `join`; validate server-side ([platform.md](./platform.md)) |
| **Reddit** | Devvit or OAuth web shell; same client bundle + `join` with Reddit user id |
| **Deep link** | `?matchId=` + platform token on WebSocket query or first `join` message |

Server extension path: replace single `dev-lobby` map in `packages/server/src/index.ts` with matchmaking API + sticky rooms — see **[lobbies-and-matchmaking.md](./lobbies-and-matchmaking.md)** and **[architecture.md](./architecture.md)**.

Build, deploy, and platform ship checklists: **[packaging-and-build.md](./packaging-and-build.md)** · **[deployment.md](./deployment.md)** · **[production-readiness-inventory.md](./production-readiness-inventory.md)**.

---

## Testing

`npm test` covers:

- v1 deck composition and distinct `teen_id` deal  
- Night 1 — no deaths  
- Day vote tie — no execution  
- Coven parity win  
- Coven kill majority + herbalist protect  

Add integration tests (multi-client WS) when matchmaking lands.
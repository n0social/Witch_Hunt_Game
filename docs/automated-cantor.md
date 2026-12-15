# Witch Hunt — Automated Cantor

Witch Hunt is designed like **Facebook Mafia** (and similar app-hosted Mafia): **no human host**. The **Cantor** is server-driven narration, timers, and UI prompts—not a player seat and not required in the lobby count.

---

## What the Cantor is

| | Automated Cantor | Tabletop host |
| --- | --- | --- |
| **Who** | Game server + UI copy | Person at the table |
| **Lobby size** | **N players only** | Often N players + 1 moderator |
| **Night** | Prompts + timers per `role_id` | “Close your eyes…” spoken |
| **Resolution** | Server runs [night order](./gameplay.md#night-sequence) | Host gestures / cards |
| **Day** | Chat + vote buttons + deadlines | Hand votes |
| **Disputes** | Rules are code; logs are source of truth | Host judgment |

**Presentation:** Optional in-world sprite at the north desk ([camera-perspective.md](./camera-perspective.md)); players mainly see **banner text**, **phase timer**, and **Cantor lines** (same flavor as [roles.md](./roles.md#host)).

---

## Match lifecycle (state machine)

```mermaid
stateDiagram-v2
  [*] --> Lobby: players join
  Lobby --> Deal: min players + start
  Deal --> Night1: assign roles
  Night1 --> Dawn: coven meet only
  Dawn --> Day: announce (no deaths)
  Day --> Night: timer or all vote
  Night --> Dawn: resolve actions
  Dawn --> Day: deaths + reveals
  Day --> Win: parity or coven dead
  Night --> Win: parity
  Win --> [*]
```

### Lobby

- Players pick **teen avatar**; server waits for **6–12** (or mode config).
- **Semi-open** role hint in UI (e.g. “This circle includes a **Seer** and **Sister of Salves**”).
- **Start** when ready threshold met (all ready or countdown).

### Deal

- Server builds deck from [default tables](./roles.md#default-decks-by-player-count).
- Each client receives **private** `role_id`, faction, and night-action rules.
- Cantor line: *“The host is seated. Bow your heads—the first night begins.”*

### Night (every night after deal)

1. **Global:** Room dims; silhouettes on circle ([rules.md](./rules.md#online-night--role-transforms-private-views)).
2. **Ordered steps:** For each role in the night queue **that exists in this deck**, server:
   - Sets **action window** for eligible living players (owner client only).
   - Accepts **target** or **pass** until deadline or submit.
   - Does **not** reveal who acted to other clients.
3. **Coven block:** After individual pre-kill roles, Coven members get **kill vote UI** (private ally list; silhouettes for targets). First night: **meet only**, no kill.
4. **Resolve:** Server applies blocks → protects → kills → investigates in a fixed **resolution pass** (document edge cases in implementation; order matches [gameplay.md](./gameplay.md#night-sequence)).
5. Transition to **Dawn** automatically.

### Dawn

- Cantor posts **public log**: deaths, failed ritual (protected), **silenced** name, **bound** name.
- Eliminated players: role reveal (unless Mystery mode) → ghost state.
- **Win check**; if none, open **Day**.

### Day

- **Chat** enabled for living players; ghosts read-only.
- **Discussion timer** (configurable, e.g. 3–8 min).
- **Vote phase:** Each living player submits one vote (Facebook-style tap/click on avatar or name list).
- **Tie policy (default):** Vendetta rule—if top votes tie, **no execution**; Cantor announces *“The host cannot agree; no one is cast out.”*
- **Win check** → **Night**.

---

## Night action UI (per player)

When the server opens your window:

| You see | You do not see |
| --- | --- |
| Your role transform (if any) | Others’ role forms |
| Legal targets for your ability | Others’ targets |
| Coven ally **names** (Coven only) | Coven allies’ witch art |
| Countdown timer | Who else is currently in an action menu |

**Pass:** Always allowed where tabletop rules allow declining an ability.

**AFK / no submit:** Counts as **pass** for that step (configurable kick after repeated misses).

---

## Day vote UI

- One vote per living player; **change vote** allowed until phase ends (Facebook Mafia style) **or** locked on first submit—pick one for v1 and document in patch notes.
- **Recommended v1:** vote locked on submit (reduces sniping).
- Show live **tally** only after vote phase closes (prevents bandwagons) **or** show running tally—design toggle; default **hidden until close**.

---

## Cantor narration (automated copy)

Rotate lines from pools; include mechanical outcome:

| Event | Example Cantor line |
| --- | --- |
| Night start | “Bow your heads. The sanctum keeps its secrets.” |
| Dawn, no death | “The moon passes; all still breathe.” |
| Dawn, death(s) | “When light returned, **[Name]** was gone.” |
| Protection | “Something wicked walked the circle, but one fate was turned aside.” |
| Day start | “Speak your conscience.” |
| Execution | “The host has spoken. **[Name]** is cast out.” |
| No execution (tie) | “The circle could not agree.” |
| Pilgrim win | “The witches are rooted out. The road is clear.” |
| Coven win | “The hidden craft has the numbers. The sanctum belongs to them.” |

Voice-over optional; text log is authoritative.

---

## Server authority

- **Single source of truth:** match ID, phase, roster, role assignments, action log.
- **Anti-cheat:** Clients send **intent** (vote, target id); server validates faction, living state, step, and target legality.
- **Reconnect:** Player rejoins same seat; if night window open, restore private action UI.
- **Spectators:** Eliminated players receive ghost chat + revealed roles in log; no actions.

---

## Player count (no +1 for host)

| Players in match | Roles dealt |
| ---: | --- |
| 6–12 | All seats are players with secret roles |

Odd/even notes from tabletop moderators **do not apply** the same way; ties are handled by [tie policy](#day) above.

---

## Tabletop mode (optional)

Groups may still play with a **human Cantor** using the same role deck; use gesture rules in [rules.md](./rules.md) *House rules*. Product default is **automated Cantor only**.
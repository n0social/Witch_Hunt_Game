# Witch Hunt — Gameplay

This guide covers **how to run a session**: setup, phases, night sequence, roles, and **roleplaying** in a witch-hunt setting. Mechanics match **Mafia / Werewolf** and the **Mafia: Vendetta** ability model unless your table chooses the classic minimal ruleset.

## Premise and roleplay

**Setting:** The **Attic Sanctum**—one witch-lair room with a moonlit window, grimoire desk, cauldron hearth, and a **binding rug** where the group sits. A dozen **pixel teens** huddle in a circle playing Witch Hunt like a slumber-party board game—until night falls and the room starts answering.

- **Day:** Pilgrim teens in full color argue and vote on the circle ([camera-perspective.md](./camera-perspective.md)).
- **Night:** Each player may **transform into their secret role** on their own screen only; everyone else stays a **blacked-out silhouette** ([rules.md](./rules.md) — online night rules).

There is **no town overworld** in v1—only this room.

**Roleplay expectation:** Play your **pilgrim teen** by day (road slang, scripture jokes, fear). Secret **roles** are the horror under the game. The **automated Cantor** posts dawn/night lines and runs timers ([automated-cantor.md](./automated-cantor.md)). Lies are in-genre; harassment is not.

| Mafia idiom | Pilgrim / Coven title |
| --- | --- |
| Civilian / Villager | **Wayfarer** (Pilgrim) |
| Mafia / Thug | **Night Acolyte** (Coven) |
| Mobster | Coven adept (Hex Snatcher, Coven Mother, …) |
| Detective / Seer | **Seer** |
| Godfather | **Coven Mother** |
| Nurse | **Sister of Salves** |
| Sheriff | **Constable** |
| Vixen | **Nymph** |

Full roster and `role_id` map: [roles.md](./roles.md). Characters can claim any title; elimination reveals the card.

### Room landmarks → game beats

| Landmark | Narrative use |
| --- | --- |
| Central rug / pentacle | Vote circle; night silhouettes |
| North window + moonbeam | Phase light; Cantor lines |
| SW crystal desk | Oracle / scry prompts |
| East cauldron | Coven kill VFX (green boil) |
| Floor crack | Hex Thief / omen flavor |

---

## Runtime (server-hosted social game)

- **Platform embed** (Facebook / Reddit) → web client ([platform.md](./platform.md)).
- **Server:** role deal, automated Cantor state machine, chat, votes, night resolution.
- **Client:** sanctum scene, teen sprites, phase UI, Cantor copy.

Details: [automated-cantor.md](./automated-cantor.md).

---

## Setup checklist

1. **Lobby:** **8** players pick teen avatar; ready up (8/8).
2. **Server** builds the **8-player** deck ([roles.md](./roles.md#default-decks-by-player-count)); show semi-open role hints.
3. **Deal** roles to clients (private).
4. **Night 1** (automated): Coven meet in UI; no kill.
5. **Dawn → Day → Night** loop until win.

### Classic minimal deck (Plotkin Werewolf)

Best for first-time players, 7–11 seats:

| Role | Count |
| --- | --- |
| Night Acolyte | 2 |
| Seer | 1 |
| Wayfarer | All remainder |

**Automated flow:** Night (ordered actions + Coven kill) → Dawn log → Day chat + vote. **No kill night 1** (product default). **No extra host seat** in lobby count.

### Recommended starter deck (Vendetta-style)

| Players | Wayfarer | Pilgrim specialists | Pilgrim leader | Coven acolytes | Coven adept |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6 | 4 | 0 | 1 Oracle | 1 | 0 |
| 7 | 4 | 0 | 1 | 2 | 0 |
| 8 | 4 | 1 | 1 | 2 | 0 |
| 9 | 5 | 1 | 1 | 2 | 0 |
| 10 | 4 | 2 | 1 | 2 | 1 |
| 11 | 6 | 1 | 1 | 2 | 1 |
| 12 | 6 | 2 | 1 | 2 | 1 |
| 13 | 6 | 2 | 1 | 3 | 1 |
| 14+ | Scale per Setup Reference pattern: ~1 leader, 1–3 specialists, remainder townsfolk; Coven ≈ ⅓ of table rounded, split thug/adept |

**First game casting tip:** **Seer** + **Sister of Salves** + **Bulwark**; add **Nymph**, **Hex Snatcher**, **Black Ledger Scribe** as you scale.

---

## Night sequence

Resolve roles in order. Skip roles not in the deck. After all wakes, night ends.

**Witch Hunt order** (aligned to Mafia: Vendetta night card):

| Order | Role (display title) | `role_id` / analog |
| ---: | --- | --- |
| 1 | **Nymph** | `nymph` / Vixen |
| 2 | Hex Snatcher | `hex_thief` |
| 3 | False Witness | `false_witness` |
| 4 | Sister of Salves | `herbalist` |
| 5 | Bulwark | `bulwark` |
| 6 | Black Ledger Scribe | `black_scribe` |
| 7 | **Coven — choose victim** | `acolyte` + adepts |
| 8 | Rival Cult kill | `rival` (optional) |
| 9 | Leader wake | `seer`, `witchfinder`, `elder`, `binder`, `confessor` |
| 10 | Mad Prophet | `mad_prophet` |
| 11 | Mourning Witch | `mourning_witch` |
| 12 | Two-by-Two Witness | `two_witness` |
| 13 | Coven Mother | `matriarch` |
| 14 | Circle Mesmerist | `mesmerist` |

**Coven block:** After prior steps, server opens **Coven kill** UI for all living Coven. **First night:** ally list only; **no victim**. Later nights: majority vote on silhouettes; timer expiry = no vote counted toward majority.

**Automated step pattern:** For each role in queue → Cantor banner → private action window on owner client → server records pass/target → resolve at end of night. At dawn, never leak Seer results to other players.

---

## Role reference

All **display titles**, abilities, and `role_id` values live in [roles.md](./roles.md). Summary:

- **Pilgrims:** **Wayfarers** (vote only) plus specialists (**Sister of Salves**, **Bulwark**, **Nymph**, **Two-by-Two Witness**, **Constable**) and one **leader** (**Seer**, **Witch-Finder**, **Elder**, **Stockade Binder**, or **Confessor**).
- **Coven:** **Night Acolytes** (shared kill) plus adepts (**Hex Snatcher**, **Coven Mother**, **Black Ledger Scribe**, **False Witness**, **Mad Prophet**, **Mourning Witch**, **Circle Mesmerist**).

---

## Day phase — circle council

1. **Dawn recap** in Cantor log.
2. **Discussion timer:** living players chat (ghosts read-only).
3. **Vote timer:** tap/click one living player to execute ([automated-cantor.md](./automated-cantor.md)).
4. **Execution** or **tie (no kill)**; role reveal; win check; auto-advance to night.

Optional later: nomination phase before vote (Vendetta-style).

### Day restrictions

- **Silenced** (Coven Mother): may speak, cannot raise hand to vote.
- **Bound** (Stockade Binder): may speak; cannot vote or use night powers.

---

## Digital implementation notes

Map cleanly to code:

| Phase | State |
| --- | --- |
| Lobby | Player count → role generator |
| Night | Ordered action queue; Coven chat channel or shared target picker |
| Dawn | Emit public `deaths[]`, `announcements[]` |
| Day | Chat + `nominations[]` + `votes{}` |
| Win check | After every elimination |

Preserve **hidden information**: only **server** adjudicates; clients see Seer results on **owner only**.

---

## Quick session timeline

| Time | Beat |
| --- | --- |
| 0–5 min | Setup, role explain |
| 5 min | Night 1 — Coven introductions |
| 10–20 min | Day 1 — often low info; practice accusations |
| Ongoing | ~5 min night + 10–15 min day per round |
| 30–90 min | Typical total runtime |

For win conditions and ability law, see [rules.md](./rules.md). For how to win as Pilgrim or Coven, see [strategies.md](./strategies.md).
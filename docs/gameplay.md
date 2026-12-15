# Witch Hunt — Gameplay

This guide covers **how to run a session**: setup, phases, night sequence, roles, and **roleplaying** in a witch-hunt setting. Mechanics match **Mafia / Werewolf** and the **Mafia: Vendetta** ability model unless your table chooses the classic minimal ruleset.

## Premise and roleplay

**Setting:** The **Attic Sanctum**—one witch-lair room with a moonlit window, grimoire desk, cauldron hearth, and a **binding rug** where the group sits. A dozen **pixel teens** huddle in a circle playing Witch Hunt like a slumber-party board game—until night falls and the room starts answering.

- **Day:** Pilgrim teens in full color argue and vote on the circle ([camera-perspective.md](./camera-perspective.md)).
- **Night:** Each player may **transform into their secret role** on their own screen only; everyone else stays a **blacked-out silhouette** ([rules.md](./rules.md) — online night rules).

There is **no town overworld** in v1—only this room.

**Roleplay expectation:** Play your **pilgrim teen** by day (road slang, scripture jokes, fear). Secret **roles** are the horror under the game. The **Cantor** narrates dawn/night. Lies are in-genre; harassment is not.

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

## Components (physical or digital clone)

- One role card per player (hidden).
- Facilitator reference: roster, night order, role abilities.
- Optional: timer, voting tokens, script card for the Cantor.

For a digital clone, mirror: secret role assignment, facilitator-only night UI, public dawn feed, day chat + structured vote.

---

## Setup checklist

1. **Choose facilitator** (Cantor).
2. **Select roles** for player count (see tables below).
3. **Explain abilities** in play before dealing cards.
4. **Deal** one facedown role per player; players memorize and hide cards.
5. **Verify** (optional): eyes closed, cards shown only to facilitator; facilitator records name ↔ team ↔ role.
6. **Begin first night** (Coven meet, no kill).

### Classic minimal deck (Plotkin Werewolf)

Best for first-time players, 7–11 seats:

| Role | Count |
| --- | --- |
| Cantor (moderator) | 1 (not in vote) |
| Coven (Werewolf analog) | 2 |
| Seer | 1 |
| Wayfarer | All remainder |

Flow: Night (Coven kill → Oracle investigate) → Day (majority lynch). **No** first-night exemption in the pure Plotkin rules; many groups add **no kill night 1** anyway.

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

**Coven block:** Facilitator: “The Coven wakes.” All Coven open eyes, confirm teammates (every night), choose victim (night 2+). Silent majority → facilitator acknowledges → “The Coven sleeps.”

**First night:** Coven learns team only; **no victim**.

### Facilitator script pattern

For each role:

1. “The [Role] wakes.”
2. Wait for gesture: target, pass, or kill mime.
3. Resolve silently (show facilitator card, nod/thumbs, etc.).
4. “The [Role] sleeps.”

At dawn, never leak Oracle results unless a variant says so.

---

## Role reference

All **display titles**, abilities, and `role_id` values live in [roles.md](./roles.md). Summary:

- **Pilgrims:** **Wayfarers** (vote only) plus specialists (**Sister of Salves**, **Bulwark**, **Nymph**, **Two-by-Two Witness**, **Constable**) and one **leader** (**Seer**, **Witch-Finder**, **Elder**, **Stockade Binder**, or **Confessor**).
- **Coven:** **Night Acolytes** (shared kill) plus adepts (**Hex Snatcher**, **Coven Mother**, **Black Ledger Scribe**, **False Witness**, **Mad Prophet**, **Mourning Witch**, **Circle Mesmerist**).

---

## Day phase — circle council

1. **Dawn recap** in character: who was found, any failed ritual, silenced/jailed names.
2. **Open debate:** accusations, defenses, fake claims, Seer readings (claimed).
3. **Nominations:** Vendetta requires ≥2 suspects; classic rules may jump straight to a push for majority.
4. **Vote** per your table’s rule set ([rules.md](./rules.md)).
5. **Execution:** reveal role, remove player, check win, announce night.

### Roleplay prompts (facilitator)

- “The Cantor marks the hour. Whose name will the host speak?”
- “The accused may have one minute of last words **before** the final vote.” (House rule; classic Werewolf allows last words only before hands rise.)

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

Preserve **hidden information**: only facilitator/server sees Coven roster and Seer results.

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
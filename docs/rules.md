# Witch Hunt — Rules

Witch Hunt is a social deduction party game with the same rules and mechanics as **Mafia** (also known as **Werewolf**). One informed minority—the **Coven**—hides among the **Town**. The Town tries to expose and eliminate the Coven; the Coven tries to survive until they control the numbers. This document defines the authoritative rules for implementing or hosting Witch Hunt.

## Design lineage

| Source | What we adopt |
| --- | --- |
| **Mafia** (Dmitry Davidoff, 1986) | Hidden teams, night kills, day votes, bluffing |
| **Werewolf** (Andrew Plotkin, 1997) | Night-first flow, Seer, two wolves in the classic template |
| **Mafia: Vendetta** (FFG) | Night → Dawn → Day, first night Coven meet-only, role abilities, tie votes |

Witch Hunt replaces crime-family flavor with a **witch-hunt setting** and **roleplayed character personas**; the rules below are unchanged unless a table agrees to a listed variant.

## Players and facilitator

| Requirement | Detail |
| --- | --- |
| **Minimum players** | 6 (with role abilities); **7+** recommended; **9–11** ideal for classic balance |
| **Maximum** | No hard cap; commercial Mafia supports 7–17 with structured role decks |
| **Facilitator** | One non-player (**Town Crier** / **Moderator**) runs night order, resolves abilities, announces deaths, and enforces rules |

The facilitator is the final judge of timing, ties, and ability interactions.

## Teams and win conditions

### Town (innocents)

**Win:** All Coven players are eliminated.

### Coven (informed minority)

**Win:** At any time, the number of **active Coven** players is **greater than or equal to** the number of **active Town** players. The Coven may then reveal themselves; the Town cannot outvote them.

> **Classic Werewolf shorthand:** Two Coven and two Town remaining is a Coven win.

### Optional third factions

Witch Hunt can use the same third-team modes as Mafia: Vendetta (documented in [gameplay.md](./gameplay.md)): **Heretic** (Loner), **Rival Circle** (Yakuza analog). Only use these with experienced groups and 10–12+ players.

## Secrecy and reveals

1. Each player receives a **secret role** at setup. Roles stay hidden until that player is **eliminated** (standard mode).
2. **Living players** may **claim** any role or alignment in speech; they must **not** show their role card or privately prove it.
3. **Eliminated players** reveal their role card to the table, then become **silent ghosts**: no speech, signals, or voting for the rest of the game.
4. During **day**, the facilitator addresses players by **real names**. During **night**, the facilitator calls **role titles** (“Oracle, open your eyes.”).

### Mystery mode (optional)

When a player dies, they do **not** reveal their role. At night, the facilitator still calls every role that was in the deck (including dead seats). Roles are revealed only when the game ends. Harder for Town; good for veterans.

## Core definitions

| Term | Meaning |
| --- | --- |
| **Active** | Alive and still in the game |
| **Eliminated** | Killed by Coven night ritual or Town day execution |
| **Asleep** | Eyes closed; default at night |
| **Awake** | Eyes open when the facilitator calls your role |
| **Ability** | A night action granted by a role card (not the Coven’s shared kill) |

### Ability rules (Vendetta-style games)

- Abilities are used **silently** (gestures only unless the table uses a written-night variant).
- A player **cannot target themselves** with an ability unless a specific role says otherwise.
- Eliminated players cannot use or be targeted by abilities.
- Players **may decline** an ability for the night (shake head / pass).
- **Coven night kill** is not an individual “ability”: a blocked Coven member still joins the Coven kill vote.

## Round structure

Every round has three steps, repeated until a team wins:

```mermaid
flowchart LR
  Night[Night]
  Dawn[Dawn]
  Day[Day]
  Night --> Dawn --> Day --> Night
```

### 1. Night

All players close their eyes. The facilitator wakes roles in a fixed **night sequence** (see [gameplay.md](./gameplay.md)). Coven members jointly choose **one** Town player to eliminate. Other roles may investigate, protect, block, or kill according to their cards.

**First night only:** Coven opens eyes and learns who is on the team. **No kill** on the first night (Vendetta / recommended for beginners).

### 2. Dawn

Everyone opens their eyes. The facilitator announces:

- Who died to the **Coven ritual** (unless protected).
- Anyone else who died from other night effects.
- Public effects (e.g. **silenced** for the coming day, **jailed** player named).

Each victim reveals their role (unless Mystery mode) and leaves the game.

Check win conditions after deaths.

### 3. Day

Living players **debate** who is in the Coven, then **vote** to execute one suspect.

**Vendetta-style day vote:**

- At least **two** players must be nominated as suspects during discussion.
- The facilitator calls a vote on **one suspect at a time** (hands up; votes cannot be taken back).
- The suspect with the **most votes** is executed.
- **Tie for highest:** no execution that day.
- Check win conditions, then: “Night falls. Everyone sleeps.”

**Classic Werewolf day vote:**

- Open discussion until a **majority** of living players agree to execute **one** player.
- No formal two-suspect rule; ties may stall until someone persuades the mob.

Tables should pick **one** day rule set and stay consistent.

## Coven night kill

- All active Coven wake together and silently agree on **one** victim (pointing / nods).
- Decision is by **majority** among Coven; if no majority, **no kill** that night (Vendetta).
- If the victim is **protected** (Healer, Ward, etc.), announce at dawn that the ritual failed—do not name the protected player as dead.
- Killers’ identities are **not** revealed to the victim.

## Open vs closed setups

| Setup | What players know before play |
| --- | --- |
| **Open** | Exact count of each power role in the deck |
| **Closed** | Only total player count |
| **Semi-open** | Partial hints (e.g. “there is an Oracle”) |

Witch Hunt’s default for new groups: **semi-open** (“There is one Oracle and one Healer.”).

## Odd player counts

Andrew Plotkin’s Werewolf rules recommend an **odd** number of **players including the moderator** so day lynch votes cannot tie and the game tends to end on a dramatic day execution. Even counts are playable with Vendetta tie rules or tie-break variants.

## House rules (common)

- **Noise at night:** Hum or tap the table so gestures are not audible.
- **No peeking:** Penalty is table-defined (often immediate elimination).
- **Timing:** Day phases may use a soft timer (e.g. 10–15 minutes) before forced vote.
- **Written night** (Cadre variant): Everyone passes a note; no eye-opening. Removes peek risk; removes Coven conferring.

## What Witch Hunt does *not* change

- Win math (Town eliminates all Coven; Coven reaches parity).
- Alternation of night and day after setup.
- Freedom of speech for the living; silence for the dead.
- The core tension: **claims are cheap; corpses tell the truth** (in standard reveal mode).

For role names, night order, player counts, and roleplay guidance, see [gameplay.md](./gameplay.md). For tactical advice, see [strategies.md](./strategies.md).
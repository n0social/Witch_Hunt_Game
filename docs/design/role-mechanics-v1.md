# Role mechanics reference (v1)

Authoritative **behavior** table for design and implementation. Display names use `ROLE_DISPLAY` in code. **Minister** = `constable`. Filler citizen = **Wayfarer** (`wayfarer`).

**8-player deal (v1):** 2 **Witch**, 1 **Minister**, **2 random specialties** from the pool below, 3 **Wayfarer**. Specialty pair changes every match.

**Win (unchanged):** Pilgrims win when **no Coven** remains alive (both witches dead). Coven wins at **parity** (coven alive ≥ pilgrims alive). Dead players leave the living circle and join **match graveyard chat** only.

| `role_id` | Display title | Faction | In v1 deal? | Night wake (v1) | What the role does | Implementation |
| --- | --- | --- | --- | --- | --- | --- |
| `wayfarer` | Wayfarer | Pilgrim | Always ×3 | No | Vote by day; no night power. | **Shipped** — vote UI only. |
| `doubter` | Doubter | Pilgrim | No | No | Same as Wayfarer (flavor). | Not in deck. |
| `constable` | Minister | Pilgrim | Always ×1 | No* | *Design:* night kill one player. *v1 table treats as vote + future wake.* | **Deck + display** — night kill **not** wired yet. |
| `herbalist` | Sister of Salves | Pilgrim | Pool | Yes | Protect one other pilgrim from the single coven kill that night (or skip). | **Shipped** — `role_wake` target/pass. |
| `seer` | Seer | Pilgrim | Pool | Yes | Inspect one player’s faction (private result). | **Shipped** — `role_wake` target/pass. |
| `bulwark` | Bulwark | Pilgrim | Pool | Planned | Protect one player; you die instead of them if they would be killed. | Pool only; wake **not** implemented. |
| `nymph` | Nymph | Pilgrim | Pool | Planned | Seduce one: cannot act or be killed that night. | Pool only. |
| `two_witness` | Two-by-Two Witness | Pilgrim | Pool | Planned | Point at two seats; private nod if same faction. | Pool only. |
| `witchfinder` | Witch-Finder | Pilgrim | Pool | Planned | Investigate **or** kill one (leader). | Pool only. |
| `elder` | Elder | Pilgrim | Pool | Planned | Investigate; your day vote counts as 2. | Pool only. |
| `binder` | Stockade Binder | Pilgrim | Pool | Planned | Investigate; if Coven, bind (no vote/night act next cycle). | Pool only. |
| `confessor` | Confessor | Pilgrim | Pool | Planned | Investigate or kill; target learns your teen face. | Pool only. |
| `witch` | Witch | Pilgrim (hidden Coven) | Always ×2 | Yes | **Coven kill vote:** witches choose one pilgrim victim per night (round 1 meet only, no kill). Majority of living witches → **one** kill. | **Shipped** — `coven_kill` face vote UI + tally. |
| `hex_thief` | Hex Snatcher | Coven | No | Planned | Block one night ability. | Not in v1 deck. |
| `matriarch` | Coven Mother | Coven | No | Planned | Silence one player next day. | Not in v1 deck. |
| `black_scribe` | Black Ledger Scribe | Coven | No | Planned | Private investigate. | Not in v1 deck. |
| `false_witness` | False Witness | Coven | No | Planned | Smear one; investigators see fake Witch. | Not in v1 deck. |
| `mad_prophet` | Mad Prophet | Coven | No | Planned | Independent kill. | Not in v1 deck. |
| `mourning_witch` | Mourning Witch | Coven | No | Planned | Kill non-Wayfarer only. | Not in v1 deck. |
| `mesmerist` | Circle Mesmerist | Coven | No | Planned | Control one vote next day. | Not in v1 deck. |
| `pretender` | False Convert | Pilgrim | No | — | Fake coven wake UI trap. | Not in v1 deck. |
| `lone_heretic` | Lone Heretic | Neutral | No | — | Solo parity win. | Not in v1 deck. |
| `rival` | Rival Cultist | Neutral | No | — | Third evil faction. | Not in v1 deck. |

## v1 specialty pool (pick 2 per game)

`herbalist`, `seer`, `bulwark`, `witchfinder`, `elder`, `binder`, `confessor`, `two_witness`, `nymph`

Night order runs only **implemented** role wakes (`herbalist`, `seer`) plus **coven meet / coven kill** when witches are in the deck.

## Graveyard (eliminated players)

When a seat dies (day execution or night kill), that player:

- Stays on the match WebSocket but **`alive: false`** in private state.
- Cannot vote, use night actions, or send **living** chat.
- Uses **graveyard** channel: messages go only to other **dead** players in the **same match** (solo graveyard chat until someone else dies).

## Next implementation order (suggested)

1. **Minister** (`constable`) — night wake + single kill rules.  
2. **Bulwark** — redirect kill.  
3. Remaining pool roles per [roles.md](../roles.md) night order.
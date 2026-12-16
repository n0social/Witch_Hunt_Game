# Role player briefings (match chat)

Per-seat copy delivered in the **private match journal** (match chat, italic gold lines). Source of truth: `packages/shared/src/role-briefing.ts`.

| `role_id` | Display title | Description (deal) | Voting / action notes |
| --- | --- | --- | --- |
| `wayfarer` | Wayfarer | Walk with the host; join the day vote. | Standard day vote reminder when vote opens |
| `doubter` | Doubter | Same as Wayfarer, skeptic flavor. | Standard day vote reminder |
| `herbalist` | Sister of Salves | Night protect one pilgrim from a kill. | — |
| `seer` | Seer | Night inspect → hint string. | — |
| `witch` | Witch | Coven; majority kill vote after night 1. | Coven kill step reminder on the face grid |
| `constable` | Minister | Night accuse; witch burns or private wrong note. | Hunt is night-only, not day vote |
| `witchfinder` | Witch Hunter | Lone shot from vote day 2+. | Separate shot UI vs pile-on vote |
| `elder` | Elder | Day vote counts **2**. | Reminder each vote day |
| `confessor` | Confessor | Optional night question → hint + target sees your teen face. | — |
| `pretender` | False Convert | Pilgrim masquerade. | No real coven kill tally (Phase B blind slot) |

See `rolePlayerBrief()` for the full roster including planned roles.

**Hints table (inspect):** `packages/shared/src/seer-hints.ts` and `docs/design/hints-table.md` (subagent).

**Deck v2:** set server env `WITCH_HUNT_DECK_VERSION=v2` — `buildV2RoleDeck()` in `deal.ts`.
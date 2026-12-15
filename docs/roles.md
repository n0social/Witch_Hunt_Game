# Witch Hunt — Roles & Teen Roster

Mechanics match Mafia / Werewolf. **Flavor:** young **pilgrims** (pixel teens) have taken shelter in a **witch’s attic sanctum** on the road. They huddle on the binding rug for a game of Witch Hunt—until night proves some of them were never just passing through.

**Factions:** **Pilgrims** vs **Coven**. Copy and UI use **Pilgrim**, never “Town” or “Seeker.”

**Setting:** [camera-perspective.md](./camera-perspective.md) · **Rules:** [rules.md](./rules.md)

---

## Factions

| Faction | Who they are | Win condition |
| --- | --- | --- |
| **Pilgrims** | Travelers of the host—innocent of the hidden craft | Eliminate every **Coven** player |
| **Coven** | Witches and acolytes wearing pilgrim shapes | Coven alive ≥ Pilgrims alive |
| **Lone Heretic** *(optional)* | Neutral pilgrim with their own omen | Special parity — [gameplay.md](./gameplay.md) |
| **Rival Cult** *(optional)* | Second hidden circle | Eliminate other evils, then parity |

The **room** is shared; the **truth** is who transforms when the lights die.

---

## Playable teens (avatars)

Cosmetic **pilgrim youth**—cloaks, satchels, road dust. Same sprite by day; base for night silhouette.

| ID | Name | Look | Silhouette note |
| --- | --- | --- | --- |
| T01 | **Riley** | Gray cloak, doubts everything | Hood bump |
| T02 | **Jules** | Patching on travel coat | Sharp collar |
| T03 | **Sam** | Long prayer scarf | Tall narrow |
| T04 | **Quinn** | Worn headband, road-worn boots | Headband notch |
| T05 | **Avery** | Spectacles, ink-stained cuffs | Round frames (void) |
| T06 | **Casey** | Tabard pins from three shrines | Spiky short hair |
| T07 | **Morgan** | Heavy pilgrim mantle | Wide shoulders |
| T08 | **River** | Wool cap, staff loop on pack | Short wide stance |
| T09 | **Skye** | Saint’s tokens braided in hair | Asymmetrical hair |
| T10 | **Phoenix** | Gloves, callus hands | Hands on hips |
| T11 | **Eden** | Scripture satchel | Strap line |
| T12 | **Blair** | Forbidden chapbook (ironic) | Central emblem (hidden at night) |

**Lobby:** 6 min · **Sweet spot:** 9–11 · **Max v1:** 12 on circle.

---

## Pilgrim titles (by role)

Mechanical names (`role_id`) stay stable for code; **display title** is what cards and UI show.

### Pilgrims — no night wake

| `role_id` | Display title | Card line | Night visual |
| --- | --- | --- | --- |
| `wayfarer` | **Wayfarer** | “You walk with the host and trust the light.” | No transform |
| `doubter` | **Doubter** | “You swore this was only a story.” | Same as Wayfarer |

*Fill decks with Wayfarers.*

### Pilgrims — specialists

| `role_id` | Display title | Ability | Transform (you only) | Station |
| --- | --- | --- | --- | --- |
| `herbalist` | **Sister of Salves** | Protect one from one kill | Hands over **salve vials** (SW desk) | Potion desk |
| `bulwark` | **Bulwark** | Protect one; you die instead | Wide stance, mantle shield | Rug edge |
| `nymph` | **Nymph** | Seduce one: cannot act or be killed | Soft glow, binding glamour FX (Vixen) | Rug edge |
| `two_witness` | **Two-by-Two Witness** | Point at two; nod if same faction | Twin thread-lines from hands | Any |
| `constable` | **Constable** | Kill one at night | Witch-hunter sash, relic sidearm (spark) | Hearth |

### Pilgrims — leaders (*one per game*)

| `role_id` | Display title | Ability | Transform (you only) | Station |
| --- | --- | --- | --- | --- |
| `seer` | **Seer** | Investigate **or** kill one | White eyes, **crystal** UI | Crystal ball |
| `witchfinder` | **Witch-Finder** | Investigate **or** kill one | Lantern + drawn hood | North altar |
| `elder` | **Elder** | Investigate; day vote counts **2** | Scales shimmer on hands | Rug center |
| `binder` | **Stockade Binder** | Investigate; if Coven, bound (no vote/night act) | Iron cuffs rune | Skull arch |
| `confessor` | **Confessor** | Investigate or kill; target learns your teen face | Soft gold aura | Moonbeam |

### Coven — shared ritual kill

| `role_id` | Display title | Ability | Transform (you only) | Station |
| --- | --- | --- | --- | --- |
| `acolyte` | **Night Acolyte** | Join Coven kill vote | Hooded **acolyte**, green cuff | Cauldron |
| `hex_thief` | **Hex Snatcher** | Block one night ability | Shadow from fingers | Floor crack |
| `matriarch` | **Coven Mother** | Silence one player next day (named at dawn) | Crown + veil | Grimoire |
| `black_scribe` | **Black Ledger Scribe** | Investigate one (private) | Floating script | Altar |
| `false_witness` | **False Witness** | Smear one; investigators see fake Acolyte | Smudged mask | Bookshelf |
| `mad_prophet` | **Mad Prophet** | Independent kill | Jagged aura | Cauldron |
| `mourning_witch` | **Mourning Witch** | Kill non-Wayfarer only | Veil + thorns | Hearth |
| `mesmerist` | **Circle Mesmerist** | Control one vote next day | Spiral eyes | Rug |

**Coven kill UI:** Living **silhouettes** on the circle; co-conspirators listed by **name panel** only—not witch sprites on teammates.

### Oddballs

| `role_id` | Display title | Faction | Notes |
| --- | --- | --- | --- |
| `pretender` | **False Convert** | Pilgrim trap | Fake Coven wake UI |
| `lone_heretic` | **Lone Heretic** | Neutral | Parity win |
| `rival` | **Rival Cultist** | Third evil | Second kill faction |

---

## Role roster totals

Use this for **art, cards, and night-skin** alignment. Numbers are **distinct secret roles**, not how many sit at the table.

| Bucket | Count | Roles |
| --- | ---: | --- |
| Pilgrim — baseline | 2 | Wayfarer, Doubter |
| Pilgrim — specialists | 5 | Sister of Salves, Bulwark, **Nymph**, Two-by-Two Witness, **Constable** |
| Pilgrim — leaders (*pick 1 per game*) | 5 | **Seer**, Witch-Finder, **Elder**, Stockade Binder, Confessor |
| Coven | 8 | Night Acolyte, Hex Snatcher, Coven Mother, Black Ledger Scribe, False Witness, Mad Prophet, Mourning Witch, Circle Mesmerist |
| Optional neutrals | 3 | False Convert, Lone Heretic, Rival Cultist |
| **Secret roles total** | **23** | All rows above |
| Teen avatars (cosmetic) | 12 | T01–T12 — not secret roles |
| Host (non-card) | 1 | Cantor |

**Per active game (typical 9-player):** 5 Wayfarer + 1 Sister of Salves + 1 **Seer** + 2 Night Acolyte = **9 seats** — only **4 unique role types** beyond filler, plus many copies of Wayfarer.

**Night skins to ship (full roster):** 23 role transforms + 12 teen silhouettes (+ Cantor optional).

**Leader rule:** Exactly **one** card from the five Pilgrim leaders is in the deck each game; the other four leader titles are unused that session.

---

## Legacy name map (docs ↔ code)

| Old / mechanical | Pilgrim or Coven title |
| --- | --- |
| Guest / Villager | **Wayfarer** |
| Oracle | **Seer** |
| Vega / Healer | **Sister of Salves** |
| Ward / Bodyguard | **Bulwark** |
| Siren / Vixen | **Nymph** (`nymph`) |
| Gossip / Journalist | **Two-by-Two Witness** |
| Marshal / Sheriff | **Constable** |
| Judge | **Elder** |
| Jailer | **Stockade Binder** |
| Initiate / Thug | **Night Acolyte** |
| Godfather | **Coven Mother** |
| Lawyer | **Black Ledger Scribe** |
| Snitch | **False Witness** |
| Femme Fatale | **Mourning Witch** |
| Psycho | **Mad Prophet** |

---

## Default decks by player count

| Players | Pilgrim line | Coven line |
| ---: | --- | --- |
| 6 | 4 Wayfarer + **Seer** | 1 Acolyte |
| 7 | 4 Wayfarer + **Seer** | 2 Acolyte |
| 8 | 4 Wayfarer + **Sister of Salves** + **Seer** | 2 Acolyte |
| 9 | 5 Wayfarer + **Sister of Salves** + **Seer** | 2 Acolyte |
| 10 | 4 Wayfarer + **Salves** + **Bulwark** + **Seer** | 2 Acolyte + **Hex Snatcher** |
| 11 | 6 Wayfarer + **Salves** + **Seer** | 2 Acolyte + **Coven Mother** |
| 12 | 6 Wayfarer + **Salves** + **Bulwark** + **Seer** | 2 Acolyte + **Mother** + **Mesmerist** |

---

## Night wake order

**Nymph** → **Hex Snatcher** → **False Witness** → **Sister of Salves** → **Bulwark** → **Black Ledger Scribe** → **Coven kill** → leader wake (**Seer** / **Witch-Finder** / **Elder** / **Stockade Binder** / **Confessor**) → **Mad Prophet** → **Mourning Witch** → **Two-by-Two Witness** → **Coven Mother** → **Circle Mesmerist**.

---

## Cantor (automated — not a player)

The Cantor is **server automation** + UI voice (Facebook Mafia–style). **Not** in player count. Optional desk sprite at north altar.

Details: [automated-cantor.md](./automated-cantor.md).

### Flavor lines (Cantor copy pools)

| Phase | Line |
| --- | --- |
| Day | “The host is seated. Speak your conscience—but mind what the dark took last night.” |
| Night | “Bow your heads. The sanctum keeps its secrets.” |
| Dawn | “The moon shows who is missing from the circle.” |

---

## Implementation IDs

```text
faction:     pilgrim | coven | neutral
role_id:     wayfarer | seer | nymph | herbalist | acolyte | matriarch | ...
display_key: UI string — "Seer", "Nymph", "Night Acolyte", …
teen_id:     T01..T12
night_skin:  role_id + variant — owner client only
silhouette:  teen_id + "_night"
```

Server rules: [rules.md](./rules.md).
# Witch Hunt — Roles & Teen Roster

Mechanics match Mafia / Werewolf. **Flavor:** a circle of **pixel teens** in a **witch’s attic sanctum** play a deadly game around the binding rug. Each player picks a **teen avatar** (cosmetic) and receives a **secret role** that only they fully see at night.

**Setting doc tie-in:** [camera-perspective.md](./camera-perspective.md) · **Rules:** [rules.md](./rules.md)

---

## Factions (no “town”)

| Faction | Who they are | Win condition |
| --- | --- | --- |
| **Seekers** | Innocent teens — the game is “just” supposed to be pretend | Eliminate every **Coven** player |
| **Coven** | Teens (or things wearing teen shapes) who secretly **are** the ritual | Coven alive ≥ Seekers alive |
| **Heretic** *(optional)* | Neutral chaos teen | Parity rule per [gameplay.md](./gameplay.md) |
| **Rival Circle** *(optional)* | Second hidden clique | Eliminate other evils then parity |

In UI and copy, say **Seekers**, not Town. The **room** is shared; the **truth** is who transforms when the lights die.

---

## Playable teens (avatars)

Cosmetic only — **no stats**. Pick at lobby; same sprite in day and as the base for night silhouette.

| ID | Working name | Vibe | Silhouette note |
| --- | --- | --- | --- |
| T01 | **Riley** | Hoodie, skeptical | Hood bump readable blacked-out |
| T02 | **Jules** | Bomber jacket, earrings | Sharp collar outline |
| T03 | **Sam** | Oversized scarf | Tall narrow silhouette |
| T04 | **Quinn** | Sporty headband | Distinct headband notch |
| T05 | **Avery** | Glasses, cardigan | Round face + frames (as void) |
| T06 | **Casey** | Punk patches | Spiky hair outline |
| T07 | **Morgan** | Cloak-ish coat | Wide shoulders |
| T08 | **River** | Beanie + boots | Short + wide stance |
| T09 | **Skye** | Star clips | Asymmetrical hair |
| T10 | **Phoenix** | Fingerless gloves | Hands on hips pose |
| T11 | **Eden** | Librarian tote | Tote strap line |
| T12 | **Blair** | Occult tee (ironic) | Central rune on shirt (hidden at night) |

**Minimum lobby:** 6 players · **Sweet spot:** 9–11 · **Max recommended v1:** 12 teens on circle.

---

## Role list (secret cards)

### Seekers — no night wake

| Role | Card line | Day play | Night (online visual) |
| --- | --- | --- | --- |
| **Guest** | “You came for snacks and vibes.” | Argue, vote | No transform; stay **silhouette** if others wake |
| **Skeptic** | “You don’t believe in magic.” | Strong votes | Same as Guest |

*Use Guests for all filler slots.*

---

### Seekers — specialists (one wake per night when called)

| Role | Ability (mechanics) | Transform visual (you only) | Map station |
| --- | --- | --- | --- |
| **Vega** *(Healer)* | Protect one player; negate one kill on them | Hands glow cyan over **apothecary vials** (SW desk) | Crystal / potion desk |
| **Ward** *(Bodyguard)* | Protect one; you die instead if they’re targeted | Armored shawl, step in front pose | Between target slot & rug |
| **Siren** | Seduce one: cannot act or be killed tonight | Pink sigil, humming animation | Rug edge |
| **Gossip** | Point at two; facilitator nods if same faction | Two spectral threads from your hands | Any |
| **Marshal** | Kill one player at night | **Witch hunter** sash + relic pistol (stun spark, not gore) | Hearth side |

---

### Seekers — leaders (**one per game**)

| Role | Ability | Transform visual (you only) | Map station |
| --- | --- | --- | --- |
| **Oracle** | Investigate **or** kill one | Eyes white, **crystal ball** UI on SW desk | Crystal ball |
| **Inquisitor** | Same as Oracle | Hood + lantern | North altar |
| **Judge** | Investigate; your day vote = 2 | scales shimmer on hands | Rug center |
| **Jailer** | Investigate; if Coven, jailed (no vote/night act) | Iron rune cuffs animation | Skull arch (NW) |
| **Confessor** | Investigate or kill; investigated learns your teen identity | Soft gold aura | Window moonbeam |

---

### Coven — shared ritual kill

| Role | Ability | Transform visual (you only) | Map station |
| --- | --- | --- | --- |
| **Initiate** | Join Coven kill vote | **Hooded acolyte** — green cuff glow | Cauldron side (E) |
| **Hex Thief** | Block one player’s night ability | Shadow tendril from fingers | Crack in floor |
| **Matriarch** | Silence a player next day (named at dawn) | **High witch** crown + veil | North grimoire |
| **Covenant Scribe** | Investigate one (private) | Floating script around hands | Altar |
| **Snitch** | Smear one; investigators see fake Initiate | Smudged mask | Bookshelf |
| **Lunatic** | Independent kill | Jagged aura, unstable sprite | Cauldron |
| **Widow** | Kill non-Guest only | Widow’s veil + thorns | East hearth |
| **Mesmerist** | Force hypnotized player’s vote next day | Spiral eyes | Rug |

**Coven kill:** During your wake, UI shows **living silhouettes** on the circle (see rules); pick victim in panel or by clicking silhouette — **no other Coven member’s witch form is revealed** on your client.

---

### Oddballs

| Role | Faction | Ability | Transform |
| --- | --- | --- | --- |
| **Pretender** | Seeker trap | Fake Coven UI wake; Coven may purge you | Half-transform glitch skin |
| **Heretic** | Neutral | Wins on special parity | Mirror-self teen |
| **Rival** | Third evil | Second kill faction | Different hue acolyte |

---

## Default decks by player count

Roles in **bold** are always in that size’s recommended set.

| Players | Seeker line | Coven line |
| ---: | --- | --- |
| 6 | 4 Guest + **Oracle** | 1 Initiate |
| 7 | 4 Guest + **Oracle** | 2 Initiate |
| 8 | 4 Guest + **Vega** + **Oracle** | 2 Initiate |
| 9 | 5 Guest + **Vega** + **Oracle** | 2 Initiate |
| 10 | 4 Guest + **Vega** + **Ward** + **Oracle** | 2 Initiate + **Hex Thief** |
| 11 | 6 Guest + **Vega** + **Oracle** | 2 Initiate + **Matriarch** |
| 12 | 6 Guest + **Vega** + **Ward** + **Oracle** | 2 Initiate + **Matriarch** + **Mesmerist** |

---

## Night wake order

Same order as [gameplay.md](./gameplay.md): Siren → Hex Thief → Snitch → Vega → Ward → Covenant Scribe → **Coven kill** → leaders → Lunatic → Widow → Gossip → Matriarch → Mesmerist.

---

## Facilitator

| Mode | Avatar |
| --- | --- |
| **In-world Host** | NPC teen **“The Archivist”** at north desk — does not vote |
| **Pure UI** | No sprite; voice/text from moon window |

Archivist sees **state** for disputes; not a playable teen.

---

## Voice lines (flavor seeds)

| Phase | Archivist sample |
| --- | --- |
| Day | “The circle is open. Speak, but remember what slept here last night.” |
| Night | “Heads down. The room is listening.” |
| Dawn | “The moonbeam shows what’s missing.” |

---

## Implementation IDs (suggested)

```text
teen_id:     T01..T12
role_id:     guest | oracle | vega | ward | initiate | matriarch | ...
night_skin:  role_id + variant (client bundle keyed by role_id; server never broadcasts others’ night_skin)
silhouette:  teen_id + "_night"
```

See [rules.md](./rules.md) for what the server may reveal during night.
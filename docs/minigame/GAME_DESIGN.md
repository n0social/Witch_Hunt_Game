# Game design — Graveyard Run (mini-game)

## Elevator pitch

A **dark, moody 32-bit graveyard sidescroller**. Play as a **witch** who moves along the ground, **jumps** over gaps, and **casts fireballs** toward the **mouse cursor** to destroy **goblins** and **ghouls**. At the end, a **massive Demon Face** boss fires **dark beam rays** that spawn near the player; you can **dodge**, but the sequence is designed so the witch **dies** (one-hit beams), is **possessed**, and the run ends in **credits** pushing **Witch Hunt Online** on the web.

This is a **ladder** experience on Reddit — skillful and memorable, not a full RPG. The narrative beat (“possession”) tees up the main game’s occult tone.

---

## Presentation

| Aspect | Target |
| --- | --- |
| Visual style | **32-bit** sidescroller (crisp pixels, limited palette, graveyard at night) |
| Mood | Dark, foggy, moonlit, occasional lightning or lantern glow |
| Camera | Side view, scrolls right with player; slight lookahead past player |
| Resolution base | Design at **480×270** or **640×360** logical pixels, integer-scaled up (fits Reddit embed + expanded) |

---

## Controls

| Input | Action |
| --- | --- |
| **A** / **←** | Move left |
| **D** / **→** | Move right |
| **W** / **↑** / Space | Jump (variable height optional; hold = slightly higher) |
| **Mouse click** (or tap on expanded mobile) | Cast **fireball** from witch toward **click world position** |

**Not in v1:** double jump, dash, aim without click (always mouse/tap direction).

### Fireball (feel)

- Spawn at witch hand/staff offset; velocity toward cursor at cast time.
- Cooldown ~0.35–0.5s so spam is limited.
- **Goblin:** 1 hit.
- **Ghoul:** 2 hits (or 1 headshot if you add weak-point later).
- Does not destroy terrain; passes through decorative props.

---

## Player — Witch

- **Movement only on ground** via A/D (no fly).
- **Jump** over pits and low tombstones.
- **Facing:** flip sprite toward last horizontal input; fireball still uses mouse vector.
- **Hitbox:** smaller than sprite (typical platformer).
- **HP:** optional during gauntlet (e.g. 3 hearts); **boss phase ignores HP** — beams = instant death for story.

*Art:* spritesheet — idle, run (4–6f), jump rise/fall, cast (2–3f), death/possession (boss end).

---

## Enemies

### Goblin

- Patrols short distance on platforms or walks toward player when in range.
- **1 fireball** to kill.
- May lunge slowly; low HP, teaching enemy.

### Ghoul

- Slower, taller silhouette; may **hover** one tile off ground or rise from behind a grave.
- **2 fireballs** (or 1 with head collision box).
- Slightly more damage to player if melee touch (if HP enabled).

| Type | Role in level |
| --- | --- |
| Goblin | Introduction, filler between set pieces |
| Ghoul | Mid-level difficulty spike, pairs with pits |

*Art:* separate spritesheets from witch; death dissolve or puff VFX.

---

## Boss — Demon Face

**Trigger:** end of level — player enters **boss arena**; scroll locks or slow scroll stops at gate.

### Presentation

- **Massive face** embedded in background / sky (mouth, eyes, horns); not a walkable platform enemy.
- Arena: flat ground, no pits; moody red/black rim light.

### Attack — dark beam rays

- Beams **spawn offset near the player** (not full-screen random): telegraph (dark pool or eye glow 0.5–0.8s), then ray sweeps or strikes vertical column.
- Player must **move/jump** to dodge.
- **On hit:** witch **dies immediately** (no HP sandbagging) — this is **scripted** after a minimum number of dodges (see below).

### Scripted outcome (possession)

Design intent: player **feels** agency (2–4 successful dodges), then a **unavoidable final beam** or grab animation:

1. Final telegraph fills lane; dodge space intentionally tight OR cutscene beam from demon eyes.
2. Witch **falls** → **possession** VFX (eyes glow, levitate, inverted colors).
3. Fade to **end credits** card.

Do **not** make the boss RNG-unfair; patterns should be readable.

*Art:* demon as layered image (face + glowing eyes/mouth); beam as separate animation strip.

---

## Level structure (summary)

One continuous scroll **right** through a graveyard. Detail: [LEVEL_DESIGN.md](./LEVEL_DESIGN.md).

1. **Tutorial flat** — 2 goblins, no pits  
2. **Graves & hops** — short pits, first ghoul  
3. **Fog hollow** — more goblins + ghoul pair  
4. **Broken wall / iron fence** — vertical interest (platform on mausoleum steps)  
5. **Pre-boss path** — last enemies, ominous music sting  
6. **Boss arena** — demon, beams, possession, credits  

Target run time: **90–150 seconds** for a clean play.

---

## End credits / CTA

Full-screen or letterboxed card after possession. Copy (use **brand 8-bit / pixel font** — same family as Witch Hunt Online menus):

```text
Like the Game?

Check out Witch Hunt Online
https://witchhuntonline.duckdns.org/
```

Optional second line (smaller):

```text
Eight pilgrims. One circle.
```

**Button (optional):** “Play full game” → opens `https://witchhuntonline.duckdns.org/` in new tab (Reddit expanded / web). Add UTM later: `?utm_source=reddit&utm_medium=devvit_minigame`.

---

## Audio (direction)

| Track | Mood |
| --- | --- |
| Level | Low pulse, wind, distant bells |
| Boss | Drone + heartbeat; beam telegraph SFX |
| End | Cut music; single sting on possession |

Ship as short loops (.ogg/.mp3); watch Devvit **bundle size**.

---

## Scope boundaries (v1)

| In | Out |
| --- | --- |
| 1 level, 1 boss, scripted end | Save, scores leaderboard |
| Goblins, ghouls, fireballs | Inventory, spells beyond fireball |
| Credits CTA | Full parity with web match |

---

## Reddit / Devvit notes

- Prefer **expanded** play for mouse aim + keyboard; inline splash can be “Tap to hunt” → expand.
- Keep total art + audio within Devvit bundle budget (see [ART_AND_LEVEL_IMAGES.md](./ART_AND_LEVEL_IMAGES.md)).
- After implementation, playtest with [devvit-research-implementation](../devvit-research-implementation/) runbook.
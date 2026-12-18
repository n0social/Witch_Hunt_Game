# Level design — Graveyard Run (one level)

Implementable layout in **world units** where **1 tile = 32×32 px** at base resolution. Total width ≈ **360 tiles (~11,520 px)** — about **4.5×** a 2560-wide viewport at scroll speed ~120 px/s → ~90s movement if never stopping.

Adjust length when playtesting; this is the **reference layout**.

---

## Global constants (for engineering)

| Constant | Value |
| --- | --- |
| Tile size | 32 px |
| Level width | **360 tiles** (11520 px) |
| Ground Y (top of walkable floor) | **tile row 12** → Y = 384 px (in 480×270 scale, use row math: `groundY = (worldHeight/tile) - 4` tiles from bottom) |
| World height | 15 tiles (480 px) |
| Gravity | Tuned for jump arc clearing **3 tiles** horizontally at run speed |
| Player run speed | ~4 tiles/s |
| Pit death | Fall below Y + 64 px → respawn at last checkpoint or instant restart zone |

**Checkpoints:** invisible markers at tile X = 0, 80, 160, 240 (before boss gate).

---

## Zone map (ASCII)

```text
X tiles →  0    40    80   120   160   200   240   280   320   360
           [Z1--][---Z2---][----Z3----][Z4][Z5][arena----][BOSS]
Ground:    ~~~~  ~~~~~ ~~  ~~~~ ~~~    ~~  ~~~~  =========  =====
           flat  pits+   fog  fence    climb  quiet  flat    demon
                 graves       mausoleum              gate
```

`~` = standard graveyard floor with collision; `=` = boss arena flat floor (no pits).

---

## Zone 1 — Tutorial flat (tiles 0–40)

| Tiles X | Geometry | Enemies |
| --- | --- | --- |
| 0–8 | Flat; spawn witch at X=2 | — |
| 10–14 | Flat | Goblin patrol |
| 22–26 | Flat | Goblin walk toward player |
| 30–40 | Gentle upward slope **optional** (1 tile steps) or flat | — |

**Teach:** move, jump optional, click to kill first goblin.

---

## Zone 2 — Graves & hops (tiles 40–90)

| Tiles X | Geometry | Enemies |
| --- | --- | --- |
| 42–48 | Pit width **2 tiles**, depth 4 | — |
| 50–55 | Raised platform (tomb lid) +1 tile high | Goblin on platform |
| 58–64 | Pit width **3 tiles** | — |
| 68–72 | Flat behind tall grave props (no collision on props) | Ghoul rise |
| 78–90 | Serial 1-tile pits | Goblin between pits |

**Art dressing:** clustered headstones (decor sprites), dead tree on tile 75.

---

## Zone 3 — Fog hollow (tiles 90–160)

| Tiles X | Geometry | Enemies |
| --- | --- | --- |
| 90–100 | Flat; **fog** parallax intensity up | 2 goblins staggered |
| 105–115 | Small **hill** (collision ramp 2 tiles) | — |
| 118–125 | Flat | Ghoul + goblin pack |
| 130–145 | Broken ground — pit 2, platform 3, pit 2 | — |
| 150–160 | Flat → checkpoint at 160 | Ghoul |

---

## Zone 4 — Fence & mausoleum (tiles 160–210)

| Tiles X | Geometry | Enemies |
| --- | --- | --- |
| 162–168 | Iron fence **decor** (foreground parallax only) | — |
| 170–178 | Steps up to mausoleum porch (+2 tiles) | Goblin on steps |
| 180–190 | Wide flat roof | 2 ghouls slow walk |
| 192–200 | Drop down ramp to ground | — |
| 202–210 | Flat | Goblin |

---

## Zone 5 — Pre-boss path (tiles 210–260)

| Tiles X | Geometry | Enemies |
| --- | --- | --- |
| 210–230 | Winding floor (gentle ups/downs 1 tile) | Fewer enemies |
| 232–238 | **Last goblin** | 1 goblin |
| 240–248 | Flat; environmental **gates** close visually behind player (script) | — |
| 250–260 | Short flat → **boss gate** trigger at 260 | Optional ghoul “final guard” |

**Audio:** boss rumble starts at tile 250.

---

## Zone 6 — Boss arena (tiles 260–360)

| Tiles X | Geometry | Encounter |
| --- | --- | --- |
| 260–270 | Scroll **decelerate**; enter arena | Cutscene: demon face rises |
| 270–360 | **Flat floor** only; invisible walls at 270 and 360 | Boss pattern |
| — | Player can move full arena | Beams (see timing) |

### Beam pattern script (reference)

| Phase | Time | Behavior |
| --- | --- | --- |
| 1 | 0–8s | Beam telegraph **left of player**, strike; dodge right |
| 2 | 8–16s | Telegraph **right**; dodge left |
| 3 | 16–24s | Cross-beam: telegraph **center**, jump |
| 4 | 24–28s | **Final** — wide telegraph, scripted hit → possession cutscene |

Player success = surviving phases 1–3; phase 4 always connects.

---

## Enemy spawn table (authoritative)

```json
[
  { "x": 320, "type": "goblin", "patrol": [300, 340] },
  { "x": 704, "type": "goblin", "patrol": null },
  { "x": 1600, "type": "goblin", "patrol": [1568, 1632] },
  { "x": 2176, "type": "ghoul", "patrol": null },
  { "x": 2880, "type": "goblin", "patrol": null },
  { "x": 2944, "type": "goblin", "patrol": null },
  { "x": 3712, "type": "ghoul", "patrol": null },
  { "x": 3840, "type": "ghoul", "patrol": null },
  { "x": 5440, "type": "goblin", "patrol": null },
  { "x": 6592, "type": "ghoul", "patrol": null },
  { "x": 7360, "type": "goblin", "patrol": null }
]
```

`x` in **pixels** (tile × 32). Engineering can load this JSON in the mini-game package.

---

## Collision layers (for tile-based ground)

| Layer | Purpose |
| --- | --- |
| **SOLID** | Ground, walls, mausoleum steps |
| **ONE_WAY** | Optional tomb lids player can jump through from below |
| **HAZARD** | Pit (if not instant fall) |
| **TRIGGER** | Checkpoints, boss gate, credits |

Decor graves/trees: **no collision** unless design needs blocking (use sparingly).

---

## Parallax layers (depth)

| Layer | Content | Scroll factor |
| --- | --- | --- |
| Back | Moon, clouds, distant hills | 0.2 |
| Mid | Far trees, chapel silhouette | 0.5 |
| Play | Tile ground + props | 1.0 |
| Front | Fog sheet, fence foreground | 1.1 (subtle) |

See [ART_AND_LEVEL_IMAGES.md](./ART_AND_LEVEL_IMAGES.md) for how to paint/export these.

---

## Playtesting goals

- First goblin dies within **10s** of first input.
- First death (pit) possible but avoidable by tile 50.
- Boss reached in **60–120s** without farming.
- Possession + credits within **30s** of boss start.

When art is ready, drop revised spawn X values if arena scale changes; **keep boss arena ≥ 3200 px wide** in world space for dodge room.
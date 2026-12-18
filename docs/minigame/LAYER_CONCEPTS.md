# Layer concepts (32/64-bit painted)

Stack order matches the sketch: **Sky** (back) → **Background** graveyard detail → **Foreground** dirt floor (covers roughly the lower third) → player stands on the dirt’s top edge.

| Layer | File | Notes |
| --- | --- | --- |
| Sky | `assets/minigame/layers/graveyard-sky-8bit-moon-right.jpg` | Stars, **moon at the far right**, no clouds. Matches the **teen sprite sheet** look. |
| Background | `assets/minigame/layers/graveyard-layer-background.jpg` | Distant graves, trees, mausoleum; sits behind the walk |
| Ground, solid | `assets/minigame/layers/graveyard-layer-ground-solid.jpg` | Continuous dirt floor, **no holes** |
| Ground, pits | `assets/minigame/layers/graveyard-layer-ground-pits.jpg` | Dirt with **full black pits**. Falling in is game over. |

The props to use with the minigame match the **high-school sitting sprite sheet** (chunky outlined sprites). Transparent PNGs are in `assets/minigame/props-8bit/`:

| Prop | File |
| --- | --- |
| Rounded tombstone | `tombstone-rounded.png` |
| Cross tombstone | `tombstone-cross.png` |
| Tall tombstone | `tombstone-tall.png` |
| Skull | `skeleton-skull.png` |
| Ribcage | `skeleton-ribcage.png` |
| Arm bones | `skeleton-arm.png` |
| Loose bones | `skeleton-bones.png` |

Boss and enemies (same sprite style):

| Piece | File |
| --- | --- |
| Red boss sky | `assets/minigame/layers/graveyard-sky-boss-red-moon.jpg` |
| Final boss: Twisted Minister, mouth closed | `assets/minigame/boss/minister-face.png` |
| Final boss: Twisted Minister, mouth open (cycle with closed) | `assets/minigame/boss/minister-face-mouth-open.png` |
| Enemy: Two-by-Two Witness | `assets/minigame/enemies/two-by-two-witness.png` |
| Enemy: Seer | `assets/minigame/enemies/seer.png` |
| Extra props | `assets/minigame/props-8bit/` iron fence, dead tree, mausoleum, wood cross |
| Witch cast pose | `assets/minigame/player/witch.png` |
| Witch standing idle | `assets/minigame/player/witch-idle.png` |
| Witch at layout size | `assets/minigame/player/witch-scale-on-layout.png` |
| Fireball cast / motion / impact | `assets/minigame/player/fireball-cast.png`, `fireball-motion.png`, `fireball-impact.png` |

**In the game:** draw sky full-bleed, draw background aligned so its horizon sits above the walk line, then draw the dirt strip so its top edge is about **one third up from the bottom** of the view. Gaps in the dirt are the pits. Witch, goblins, and the demon stay separate sprites on top of the dirt and under any extra close foreground props.

# Layer concepts (32/64-bit painted)

Stack order matches the sketch: **Sky** (back) → **Background** graveyard detail → **Foreground** dirt floor (covers roughly the lower third) → player stands on the dirt’s top edge.

| Layer | File | Notes |
| --- | --- | --- |
| Sky | `assets/minigame/layers/graveyard-sky-moon-right.jpg` | Stars across the sky, **moon at the far right**, no clouds. Same illustrated style as the role roster. |
| Background | `assets/minigame/layers/graveyard-layer-background.jpg` | Distant graves, trees, mausoleum; sits behind the walk |
| Ground, solid | `assets/minigame/layers/graveyard-layer-ground-solid.jpg` | Continuous dirt floor, **no holes** |
| Ground, pits | `assets/minigame/layers/graveyard-layer-ground-pits.jpg` | Dirt with **full black pits**. Falling in is game over. |

Style matches the **Witch Hunt role roster**: outlined colonial dark-fantasy illustration, not a separate painterly or 8-bit look.

Transparent props (magenta keyed out) live in `assets/minigame/props/`:

| Prop | File |
| --- | --- |
| Rounded tombstone | `tombstone-rounded.png` |
| Cross tombstone | `tombstone-cross.png` |
| Tall tombstone | `tombstone-tall.png` |
| Skull | `skeleton-skull.png` |
| Ribcage | `skeleton-ribcage.png` |
| Arm bones | `skeleton-arm.png` |
| Loose bones | `skeleton-bones.png` |

**In the game:** draw sky full-bleed, draw background aligned so its horizon sits above the walk line, then draw the dirt strip so its top edge is about **one third up from the bottom** of the view. Gaps in the dirt are the pits. Witch, goblins, and the demon stay separate sprites on top of the dirt and under any extra close foreground props.

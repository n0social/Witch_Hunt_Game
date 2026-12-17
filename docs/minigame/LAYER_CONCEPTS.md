# Layer concepts (32/64-bit painted)

Stack order matches the sketch: **Sky** (back) → **Background** graveyard detail → **Foreground** dirt floor (covers roughly the lower third) → player stands on the dirt’s top edge.

| Layer | File | Notes |
| --- | --- | --- |
| Sky | `assets/minigame/layers/graveyard-layer-sky-stars.jpg` | Wide night sky, **more stars**, **no moon**. Stretch across the view. |
| Background | `assets/minigame/layers/graveyard-layer-background.jpg` | Distant graves, trees, mausoleum; sits behind the walk |
| Ground, solid | `assets/minigame/layers/graveyard-layer-ground-solid.jpg` | Continuous dirt floor, **no holes** |
| Ground, pits | `assets/minigame/layers/graveyard-layer-ground-pits.jpg` | Dirt with **full black pits**. Falling in is game over. |

Style is painted **32/64-bit**, not 8-bit tiles. These are **concept stills** for one screen width. The full level repeats or extends the same layers as longer strips.

**In the game:** draw sky full-bleed, draw background aligned so its horizon sits above the walk line, then draw the dirt strip so its top edge is about **one third up from the bottom** of the view. Gaps in the dirt are the pits. Witch, goblins, and the demon stay separate sprites on top of the dirt and under any extra close foreground props.

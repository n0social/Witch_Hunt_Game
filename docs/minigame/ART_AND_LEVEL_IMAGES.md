# Art pipeline — graveyard level images

Answer to: **one long horizontal image vs separate images pieced together?**

**Short answer (team direction):** Use **wide segment images** placed **whole** at `worldX` — background strips that **stitch** left-to-right, plus **foreground** PNGs with alpha. See **[LEVEL_SEGMENTS.md](./LEVEL_SEGMENTS.md)**. Optional hidden collision data; characters stay separate sprites.

Legacy hybrid notes below still apply if you split BG/FG further:

1. **Several wide chunk images** (1024×480 typical) per zone — **primary look**.  
2. **Foreground** props as full images, not a tile grid.  
3. **Optional 32×32 tileset** only for invisible collision ([TILESET.md](./TILESET.md)).

That gives a cohesive **32-bit graveyard** look without an unmaintainable 15,000×480 PSD, and it fits **Devvit’s ~32 MB bundle** limit.

---

## Why not one ultra-wide level image?

| Problem | Detail |
| --- | --- |
| **File size** | 11,520 × 480 × true 32-bit art can be **megabytes** uncompressed; hard to budget with sprites + audio |
| **Collision** | You’d hand-draw a separate collision map anyway — duplicating work |
| **Iteration** | Moving one pit means repainting a huge canvas |
| **Seams / compression** | JPEG artifacts on pixel art; PNG is huge |
| **Engine** | Canvas/WebGL still **chunks** internally; you gain little vs authored tiles |

**Exception:** A **non-colliding** background painting exported as **2–4 horizontal strips** (parallax only) *can* be long, but export as **separate slices** (see below), not one 11k PSD layer for everything.

---

## Recommended structure

```text
                    ┌── parallax_back_0.png (1024×270, tiles horizontally)
  Camera scroll ──► ├── parallax_mid_0.png
                    ├── ground tileset.png (32×32 grid, ~20–40 tiles)
                    ├── decor sprites (grave_a.png, tree_dead.png, …)
                    └── characters (witch, goblin, ghoul, demon — you supply)
```

### 1. Ground tileset (required)

- **One PNG** grid: e.g. 512×128 containing 32×32 tiles.
- Include: top grass/dirt edge, fill, inner corner, pit edge, mausoleum stone top, ramp pieces.
- **Collision** comes from a **tile map** (array of tile IDs), not from image alpha — unless you auto-generate from color key (slower workflow).

**Tooling:** Aseprite, LibreSprite, or Photoshop grid; export with **no anti-aliasing**.

### 2. Parallax backgrounds (2–3 layers)

Two workflows both work:

| Approach | Export | Best for |
| --- | --- | --- |
| **A. Tiling strips** | **1024×270** (or 960×270) PNG that **seamlessly tiles** horizontally | Infinite-looking sky/hills; smallest file size |
| **B. Chunk paintings** | **5–8 unique** images, each **512–1024 px wide × 270 px tall** | Hand-painted graveyard silhouettes that change per zone |

Use **A** for moon/sky/fog; use **B** for mid-layer chapel, dead forest, demon horizon near boss.

**Not** one 11,520 px wide file — export **chunks aligned to zone boundaries** (e.g. tiles 0–90, 90–160, … from [LEVEL_DESIGN.md](./LEVEL_DESIGN.md)) so artists paint **~8 screens** of mid-ground.

### 3. Set dressing (decor sprites)

- Individual PNGs with transparency: tombstones, crosses, iron fence sections, dead bushes.
- Placed in level JSON at `(x, y)`; **no collision** unless marked in editor.
- Keeps the level readable and avoids repainting ground tiles for every variant.

### 4. Boss arena

- **Demon face:** large sprite or **512×512** (or multi-layer: face back, eyes, mouth) anchored to arena center-top.
- **Beams:** separate animation frames; screen-space or world-space overlay.
- Ground in arena still uses **same tileset** (flat stone tiles) for consistency.

---

## If you only have AI / paint tools for “the level look”

AI tools rarely output **perfect tileable 32×32 grids** or clean collision. Practical workflow:

1. Generate **mood reference** (one image) for palette and silhouette — **not** shipped as the level.
2. Human (or careful manual edit) builds **tileset** from that reference (8–16 core tiles).
3. Generate **mid-ground chunks** per zone (1024×270) with strong prompt: *“side-scrolling graveyard parallax layer, no characters, seamless horizontal, 32-bit pixel art”* — then **fix seams by hand** in Aseprite.
4. Never rely on one AI pass for the **playable floor**; draw **collision tiles** by hand.

We can add a `reference/` folder later for approved palette swatches (#1a1a2e sky, #2d4a3e fog, etc.) — not generated in this doc.

---

## Separate images vs “piecing together” in code

| Piece | Separate files? | How engine uses them |
| --- | --- | --- |
| Sky / far hills | Yes (1–2 tileable strips) | Draw repeated `drawImage` with offset `scroll * 0.2` |
| Mid graveyard | Yes (5–8 chunks) | Draw when `cameraX` in chunk’s world X range |
| Ground | **Tileset** + **tile map array** | Draw only visible tile columns |
| Tombstones / trees | Yes (many small PNGs) | Positions from level JSON |
| Witch / enemies | Yes (spritesheets) | Entity system |

**Piecing together** happens in the **level editor data** (JSON / Tiled), not by stitching PNGs in Photoshop into one master file.

### Optional: Tiled Map Editor

- Layer **Ground** → tileset PNG + collision property on tiles.
- Layer **Objects** → place ghoul spawn, checkpoints, boss trigger.
- Export JSON → load in mini-game.

---

## Target export specs (checklist for art)

| Asset | Size / format | Notes |
| --- | --- | --- |
| Tileset | 32×32 cells, PNG | Power-of-two sheet preferred |
| Parallax back | 1024×270 PNG, seamless L-R | |
| Parallax mid chunks | 1024×270 PNG × N | Unique art per zone |
| Decor | multiples of 32 height preferred | Anchor bottom-center |
| Witch / enemies | 32×32 or 48×48 frames | Consistent scale to tiles |
| Demon face | up to 256–512 px wide | Boss arena only |
| Font | bitmap or `.woff2` pixel font | Credits per [GAME_DESIGN.md](./GAME_DESIGN.md) |

---

## Can the agent “do” level design?

| Deliverable | Status |
| --- | --- |
| **Layout, pits, spawns, boss timing** | **Yes** — [LEVEL_DESIGN.md](./LEVEL_DESIGN.md) + spawn JSON |
| **Collision tile map (numbers)** | **Yes** — can generate a `level-01.json` when you start implementation |
| **Finished painted graveyard art** | **No** — needs your art or hand-built tiles; AI is reference-only |
| **Procedural placeholder** | **Yes** — colored rectangles / snes-dev placeholder tiles for playtest before final art |

---

## Summary decision

| Question | Recommendation |
| --- | --- |
| One long horizontal image for the **whole** level? | **No** (except optional non-colliding parallax, and even then split into chunks or tileable strips) |
| Separate images pieced in engine? | **Yes** — tileset + parallax chunks + decor sprites + your characters |
| Who builds the playable floor? | **Tile map + tileset** (hand-authored); aligns with 32-bit sidescroller norms and Devvit bundle limits |
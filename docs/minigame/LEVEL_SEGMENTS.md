# Level art — full images that stitch (background + foreground)

**Product choice:** The graveyard level is **not** built from repeating 32×32 gameplay tiles as the main look. You (**or AI**) produce **wide segment images**; the engine **places each image whole** at a world X position. Segments **butt together** so sky, horizon, and ground lines align.

Optional: a hidden **collision** layer (simple tiles or rectangles) — invisible to players.

---

## Layers

| Layer | What it is | Stitches? |
| --- | --- | --- |
| **Background** | Sky, moon, far hills, fog | Yes — left/right edges should match the next segment |
| **Mid / ground painting** | Graveyard floor *look*, paths, distant tombs (decorative) | Yes — ground horizon at same Y across joins |
| **Foreground** | Trees, fence, close graves, gate (in front of witch) | Often per-zone; alpha PNGs, can overlap segment bounds |
| **Gameplay collision** | Invisible pits, platforms (data or simple grid) | Not visible — separate from art |

Characters (witch, goblins, demon) stay **separate sprites**, not baked into background segments.

---

## Segment sizes (reference)

| Use | Suggested size | Notes |
| --- | --- | --- |
| One “zone” strip | **1024×270** or **1024×480** | Matches ~32 tiles wide at 32 px/tile for layout math |
| Whole level | **6–12 segments** | Our layout is ~11 520 px wide ≈ **eleven 1024px** strips |
| Foreground props | Any height; **anchor bottom** | e.g. 128×192 grave, placed at `(worldX, groundY)` |

Pick **one height** for all background segments (e.g. **480px** = full level camera height) and stick to it.

---

## How segments tie together

```text
World X →  0        1024      2048      3072 …
           ┌────────┬────────┬────────┐
  BG paint │ seg_00 │ seg_01 │ seg_02 │ …
           └────────┴────────┴────────┘
  FG props     🪦       🌲        ⛓
```

**Authoring rules:**

1. **Same horizon Y** on every segment (e.g. ground line at **pixel row 400** in a 480px-tall strip).
2. **Edge colors:** Last column of `seg_00` should be close to first column of `seg_01` (sky gradient, hill silhouette).
3. **No characters** in segment art (so you can swap sprites later).
4. **Pits / platforms** are cut from **collision data**; the painting can show a visual hole even if collision is separate.

AI prompt tip: *“side-scrolling graveyard parallax slice, 1024×480, 32-bit pixel art, no characters, seamless horizontal edges, dark moody night”* — then **hand-fix the seam** in Aseprite.

---

## Manifest (engine)

`level-01-segments.json` lists segments:

```json
{
  "segmentHeight": 480,
  "background": [
    { "id": "z1_tutorial", "src": "segments/bg_z1.png", "worldX": 0 },
    { "id": "z2_graves", "src": "segments/bg_z2.png", "worldX": 1024 }
  ],
  "foreground": [
    { "id": "tree_75", "src": "props/tree_dead.png", "worldX": 2400, "groundY": 384 }
  ]
}
```

`worldX` is the **left** edge of the image in level pixels (same scale as [LEVEL_DESIGN.md](./LEVEL_DESIGN.md)).

---

## Versus the 32×32 tileset

| Approach | When |
| --- | --- |
| **Segment images (this doc)** | **Primary look** — AI-friendly, painterly graveyard |
| **32×32 tileset** (`TILESET.md`) | Optional ground **collision** or very small prototype only |

---

## Example assets in repo

Placeholder strips (PIL-generated, not final art):

- `assets/minigame/segments/bg_seg_00.png` … `bg_seg_02.png`
- `assets/minigame/segments/fg_grave_cluster.png`
- Manifest: `assets/minigame/level-01-segments.json`

Preview: [minigame-preview](https://witchhuntonline.duckdns.org/minigame-preview/) → **Segment layers** mode.

Regenerate:

```bash
python3 assets/minigame/render_level_segments.py
```
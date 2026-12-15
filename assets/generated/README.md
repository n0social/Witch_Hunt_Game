# Generated witch assets (owner night form)

Primary **Witch** (`role_id` `acolyte`) — the default Coven skin players see on their own client at night. **Coven Mother** (`matriarch`) included as an optional variant column.

## `witch-sprite-sheet.png`

Each cell is **32×32** art scaled **2×** (nearest-neighbor) inside a labeled row:

| Cell | Description |
| --- | --- |
| idle front | Hooded Witch, void face, steepled hands, **green cuff** on character's left wrist |
| ¾ side | Profile-readable hood bump, forward arm with cuff |
| silhouette | Witch (`acolyte`) shape as `#0d0d12` fill + `#2a2a35` rim |
| xfm 1–3 | Owner `transform_in`: pilgrim flash → burst → robe lock-in |
| acolyte | Same as idle front (sheet anchor for engineers; `role_id` unchanged) |
| matriarch | Crown + lace veil variant on shared robe palette |

Palette: robe `#1a1528` / `#2d2540`, cuff `#3d9a5c`, outline `#1a1a2e`.

## `witch-demo.gif`

Loop (~2.5s): generic **teen night silhouette** (4 holds) → **3 transform frames** → **8-frame** Witch idle with 1px vertical bob and green cuff / hood pulse.

Source: `build_witch_assets.py` (Pillow). Re-run to regenerate.

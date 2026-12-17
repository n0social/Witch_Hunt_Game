#!/usr/bin/env python3
"""Render 32×32 graveyard ground tiles (placeholder pixel art) for Graveyard Run."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

MONOREPO_BASE = Path(__file__).resolve().parents[2]
OUT_DIR = MONOREPO_BASE / "assets/minigame"
PREVIEW_DIR = MONOREPO_BASE / "packages/minigame-preview/assets"

TS = 32
# Walk surface is the top edge of the grass band; feet align to row SURFACE_ROW (from top).
SURFACE_ROW = 10
GRASS_H = 5

PAL = {
    "grass": (61, 92, 66, 255),
    "grass_hi": (77, 115, 84, 255),
    "grass_sh": (48, 72, 52, 255),
    "dirt": (42, 36, 48, 255),
    "dirt_hi": (58, 51, 68, 255),
    "dirt_lo": (30, 26, 36, 255),
    "stone": (74, 74, 88, 255),
    "stone_hi": (98, 98, 110, 255),
    "pit": (6, 4, 10, 255),
    "moss": (52, 68, 58, 255),
}


def new_tile() -> Image.Image:
    return Image.new("RGBA", (TS, TS), (0, 0, 0, 0))


def dirt_body(im: Image.Image, y0: int) -> None:
    px = im.load()
    for y in range(y0, TS):
        for x in range(TS):
            n = (x * 3 + y * 5) % 7
            c = PAL["dirt_hi"] if n == 0 else PAL["dirt"] if n != 1 else PAL["dirt_lo"]
            px[x, y] = c


def grass_band(im: Image.Image, x0: int, x1: int) -> None:
    px = im.load()
    for y in range(SURFACE_ROW, SURFACE_ROW + GRASS_H):
        for x in range(x0, x1):
            n = (x + y) % 5
            if y == SURFACE_ROW:
                px[x, y] = PAL["grass_hi"]
            elif n == 0:
                px[x, y] = PAL["moss"]
            else:
                px[x, y] = PAL["grass"]


def tile_grass_left_cap() -> Image.Image:
    """Map tile 0,0: left edge of the world — use on first column."""
    im = new_tile()
    grass_band(im, 0, TS)
    dirt_body(im, SURFACE_ROW + GRASS_H)
    px = im.load()
    for y in range(SURFACE_ROW, TS):
        px[0, y] = PAL["grass_sh"]
    return im


def tile_grass_center() -> Image.Image:
    im = new_tile()
    grass_band(im, 0, TS)
    dirt_body(im, SURFACE_ROW + GRASS_H)
    return im


def tile_grass_right_cap() -> Image.Image:
    im = new_tile()
    grass_band(im, 0, TS)
    dirt_body(im, SURFACE_ROW + GRASS_H)
    px = im.load()
    for y in range(SURFACE_ROW, TS):
        px[TS - 1, y] = PAL["grass_sh"]
    return im


def tile_grass_inner_left() -> Image.Image:
    """Grass continues from the left neighbor."""
    im = tile_grass_center()
    return im


def tile_grass_inner_right() -> Image.Image:
    im = tile_grass_center()
    return im


def tile_dirt_fill() -> Image.Image:
    im = new_tile()
    dirt_body(im, 0)
    return im


def tile_stone_platform() -> Image.Image:
    im = new_tile()
    dirt_body(im, SURFACE_ROW + 8)
    px = im.load()
    for y in range(SURFACE_ROW + 2, SURFACE_ROW + 8):
        for x in range(TS):
            px[x, y] = PAL["stone_hi"] if y == SURFACE_ROW + 2 else PAL["stone"]
    grass_band(im, 0, TS)
    return im


def tile_pit_lip_left() -> Image.Image:
    im = new_tile()
    dirt_body(im, SURFACE_ROW + GRASS_H)
    grass_band(im, 0, TS - 6)
    px = im.load()
    for y in range(SURFACE_ROW, TS):
        for x in range(TS - 6, TS):
            px[x, y] = PAL["pit"]
    return im


def tile_pit_lip_right() -> Image.Image:
    im = new_tile()
    dirt_body(im, SURFACE_ROW + GRASS_H)
    grass_band(im, 6, TS)
    px = im.load()
    for y in range(SURFACE_ROW, TS):
        for x in range(0, 6):
            px[x, y] = PAL["pit"]
    return im


def tile_pit_void() -> Image.Image:
    im = new_tile()
    px = im.load()
    for y in range(SURFACE_ROW + 1, TS):
        for x in range(TS):
            px[x, y] = PAL["pit"]
    for y in range(SURFACE_ROW - 1, SURFACE_ROW + 1):
        for x in range(TS):
            px[x, y] = PAL["dirt_lo"]
    return im


def tile_boss_stone() -> Image.Image:
    im = new_tile()
    px = im.load()
    for y in range(SURFACE_ROW, TS):
        for x in range(TS):
            n = (x + y) % 4
            px[x, y] = PAL["stone_hi"] if n == 0 else PAL["stone"]
    for x in range(TS):
        px[x, SURFACE_ROW] = PAL["dirt_lo"]
    return im


TILES: list[tuple[str, str, Image.Image]] = [
    ("grass_left_cap", "First map column / left edge", tile_grass_left_cap()),
    ("grass_center", "Default walkable ground", tile_grass_center()),
    ("grass_right_cap", "Right edge of ground strip", tile_grass_right_cap()),
    ("grass_inner_left", "Same as center; abut left_cap on its left", tile_grass_inner_left()),
    ("grass_inner_right", "Same as center; abut right_cap on its right", tile_grass_inner_right()),
    ("dirt_fill", "Underground / no grass (decorative)", tile_dirt_fill()),
    ("stone_platform", "Raised tomb lid (+1 row)", tile_stone_platform()),
    ("pit_lip_left", "Ground with pit opening on the right", tile_pit_lip_left()),
    ("pit_lip_right", "Ground with pit opening on the left", tile_pit_lip_right()),
    ("pit_void", "Empty pit cell (no collision)", tile_pit_void()),
    ("boss_stone", "Boss arena floor", tile_boss_stone()),
]

COLS = 8


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    rows = (len(TILES) + COLS - 1) // COLS
    sheet = Image.new("RGBA", (COLS * TS, rows * TS), (0, 0, 0, 0))
    manifest = {
        "tileSize": TS,
        "surfaceRow": SURFACE_ROW,
        "image": "graveyard-tileset.png",
        "columns": COLS,
        "tiles": [],
    }

    for i, (tid, desc, img) in enumerate(TILES):
        col, row = i % COLS, i // COLS
        sheet.paste(img, (col * TS, row * TS))
        manifest["tiles"].append(
            {
                "id": i,
                "name": tid,
                "description": desc,
                "sheetX": col,
                "sheetY": row,
                "collision": tid not in ("pit_void", "dirt_fill"),
            }
        )
        single = OUT_DIR / f"tile_{tid}.png"
        img.save(single)

    sheet_path = OUT_DIR / "graveyard-tileset.png"
    sheet.save(sheet_path)
    sheet.save(PREVIEW_DIR / "graveyard-tileset.png")

    (OUT_DIR / "tileset-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (PREVIEW_DIR / "tileset-manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )

    print(f"Wrote {sheet_path} ({len(TILES)} tiles)")
    print(f"First-map tile: {OUT_DIR / 'tile_grass_left_cap.png'}")


if __name__ == "__main__":
    main()
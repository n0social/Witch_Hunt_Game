#!/usr/bin/env python3
"""Placeholder graveyard level segments (full-width strips) that stitch edge-to-edge."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw

MONOREPO_BASE = Path(__file__).resolve().parents[2]
OUT = MONOREPO_BASE / "assets/minigame/segments"
PREVIEW = MONOREPO_BASE / "packages/minigame-preview/assets/segments"

W = 1024
H = 480
GROUND_Y = 400  # shared horizon / walk line across all segments


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def sky_gradient(im: Image.Image, x_offset: int = 0) -> None:
    px = im.load()
    for y in range(GROUND_Y):
        t = y / max(1, GROUND_Y)
        for x in range(W):
            wx = x_offset + x
            r = lerp(13, 26, t)
            g = lerp(16, 35, t)
            b = lerp(32, 64, t)
            if wx % 900 < 80 and y < 120:
                b = min(255, b + 40)
            px[x, y] = (r, g, b, 255)


def ground_body(im: Image.Image, variant: int) -> None:
    draw = ImageDraw.Draw(im)
    for y in range(GROUND_Y, H):
        t = (y - GROUND_Y) / (H - GROUND_Y)
        c = (42 + variant * 4, 36, 48 + variant * 2)
        draw.line([(0, y), (W, y)], fill=(*c, 255))
    # grass line
    for x in range(W):
        im.putpixel((x, GROUND_Y), (77, 115, 84, 255))
        im.putpixel((x, GROUND_Y + 1), (61, 92, 66, 255))


def hills(im: Image.Image, x_offset: int, amp: int) -> None:
    draw = ImageDraw.Draw(im)
    pts = []
    for x in range(W + 1):
        wx = x_offset + x
        h = GROUND_Y - 80 - int(25 * (1 + 0.3 * (wx % 400) / 400))
        h -= (wx // 200) % 3 * 12
        pts.append((x, h))
    pts.append((W, GROUND_Y))
    pts.append((0, GROUND_Y))
    draw.polygon(pts, fill=(20, 28, 22, 255))


def stitch_edge(dst: Image.Image, src_edge_column: tuple[int, ...], side: str) -> None:
    """Copy RGB from previous segment's right edge onto our left edge column."""
    px = dst.load()
    for y in range(H):
        if side == "left":
            px[0, y] = (*src_edge_column[y][:3], 255)


def seg_colors(seg_index: int) -> tuple[int, int]:
    return (seg_index * 3, seg_index * 2)


def render_segment(index: int, prev_right_edge: list[tuple[int, ...]] | None) -> Image.Image:
    im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    vx, vy = seg_colors(index)
    sky_gradient(im, index * W)
    hills(im, index * W, 20 + index * 8)
    ground_body(im, index)

    # Zone flavor
    draw = ImageDraw.Draw(im)
    if index == 0:
        draw.ellipse((W - 120, 40, W - 76, 84), fill=(232, 228, 208, 255))
    if index == 1:
        for gx in (200, 280, 720, 800):
            draw.rectangle((gx, GROUND_Y - 36, gx + 24, GROUND_Y), fill=(69, 64, 79, 255))
        # visual pit
        draw.rectangle((430, GROUND_Y + 2, 510, H), fill=(6, 4, 10, 255))
    if index == 2:
        for x in range(0, W, 4):
            draw.line([(x, 120), (x + 2, H)], fill=(70, 80, 95, 40))
    if index >= 3:
        draw.rectangle((0, 0, W, 160), fill=(40, 12, 20, 60))
        draw.ellipse((W // 2 - 100, 30, W // 2 + 100, 130), fill=(106, 24, 40, 255))

    if prev_right_edge is not None:
        for y in range(H):
            im.putpixel((0, y), (*prev_right_edge[y][:3], 255))
            im.putpixel((1, y), (*prev_right_edge[y][:3], 255))

    return im


def render_fg_grave() -> Image.Image:
    im = Image.new("RGBA", (96, 128), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    draw.rectangle((28, 40, 68, 128), fill=(69, 64, 79, 255))
    draw.rectangle((24, 32, 72, 40), fill=(58, 54, 68, 255))
    return im


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PREVIEW.mkdir(parents=True, exist_ok=True)

    segment_count = 4
    backgrounds = []
    prev_edge: list[tuple[int, ...]] | None = None
    for i in range(segment_count):
        im = render_segment(i, prev_edge)
        name = f"bg_seg_{i:02d}.png"
        path = OUT / name
        im.save(path)
        im.save(PREVIEW / name)
        prev_edge = [im.getpixel((W - 1, y)) for y in range(H)]
        backgrounds.append(
            {
                "id": f"seg_{i:02d}",
                "src": f"segments/{name}",
                "worldX": i * W,
                "width": W,
                "height": H,
            }
        )

    fg = render_fg_grave()
    fg_path = OUT / "fg_grave_cluster.png"
    fg.save(fg_path)
    fg.save(PREVIEW / "fg_grave_cluster.png")

    manifest = {
        "segmentHeight": H,
        "groundLineY": GROUND_Y,
        "segmentWidthDefault": W,
        "background": backgrounds,
        "foreground": [
            {
                "id": "grave_example",
                "src": "segments/fg_grave_cluster.png",
                "worldX": 2150,
                "groundY": GROUND_Y,
                "anchor": "bottom-left",
            }
        ],
    }
    json_path = MONOREPO_BASE / "assets/minigame/level-01-segments.json"
    json_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (PREVIEW.parent / "level-01-segments.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Wrote {segment_count} segments to {OUT}")


if __name__ == "__main__":
    main()
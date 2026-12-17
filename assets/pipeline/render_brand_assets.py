#!/usr/bin/env python3
"""Regenerate logo, title plaque, favicon, and Reddit Devvit icon (Pillow)."""
from __future__ import annotations
import math
import sys
from pathlib import Path
from PIL import Image

_REPO = Path(__file__).resolve().parents[2]
_CLIENT = _REPO / "packages" / "client"
UI_KIT = _CLIENT / "public" / "ui-kit"
DEVVIT_ICON = _REPO / "packages" / "devvit-app" / "assets" / "icon.png"
WOOD_DEEP, WOOD_MID, WOOD_LITE, WOOD_GRAIN = (58,31,46), (74,40,56), (96,52,70), (44,24,36)
IRON_DARK, IRON_MID, IRON_LITE = (45,50,62), (90,98,116), (122,132,152)
GOLD_DARK, GOLD_MID, GOLD_LITE = (168,120,32), (212,160,48), (248,208,96)
TEXT_CREAM, TEXT_SHADOW = (245,235,224), (28,14,22)
_GLYPHS = {
    " ": ["....."]*7,
    "H": ["#...#","#...#","#...#","#####","#...#","#...#","#...#"],
    "I": ["#####","..#..","..#..","..#..","..#..","..#..","#####"],
    "N": ["#...#","##..#","#.#.#","#..##","#...#","#...#","#...#"],
    "T": ["#####","..#..","..#..","..#..","..#..","..#..","..#.."],
    "U": ["#...#","#...#","#...#","#...#","#...#","#...#","#####"],
    "W": ["#...#","#...#","#...#","#.#.#","#.#.#","##.##","#...#"],
    "C": [".####","#....","#....","#....","#....","#....",".####"],
    "O": [".###.","#...#","#...#","#...#","#...#","#...#",".###."],
    "L": ["#....","#....","#....","#....","#....","#....","#####"],
    "E": ["#####","#....","#....","####.","#....","#....","#####"],
}

def _put(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x,y), c)

def _board(w, h):
    im = Image.new("RGBA", (w,h), (0,0,0,0))
    m, il, it, ir, ib = 3, 7, 6, w-7, h-6
    for y in range(h):
        for x in range(w):
            border = x < m or y < m or x >= w-m or y >= h-m
            if border:
                c = IRON_MID if (x+y)%4 else IRON_DARK
                if (il-2 <= x <= il or ir <= x <= ir+1) and it <= y <= ib:
                    c = IRON_LITE
                _put(im,x,y,(*c,255))
            elif il <= x <= ir and it <= y <= ib:
                s = (y + x//5) % 7
                c = [WOOD_GRAIN,WOOD_DEEP,WOOD_DEEP,WOOD_MID,WOOD_MID,WOOD_LITE,WOOD_LITE][s]
                _put(im,x,y,(*c,255))
    cy = h//2
    for cx in (il+6, ir-6):
        for dy in range(-2,3):
            for dx in range(-2,3):
                if abs(dx)==abs(dy):
                    d = abs(dx)+abs(dy)
                    col = (GOLD_LITE,GOLD_MID,GOLD_DARK)[min(d,2)]
                    _put(im,cx+dx,cy+dy,(*col,255))
    return im

def _text_width(text, scale):
    w = 0
    for ch in text:
        w += (3 if ch == " " else 6) * scale
    return max(0, w - scale)

def _text(im, text, ox, oy, scale=2, center_x=None):
    if center_x is not None:
        ox = center_x - _text_width(text, scale) // 2
    x = ox
    for ch in text:
        g = _GLYPHS.get(ch.upper(), _GLYPHS[" "])
        for row in range(7):
            for col in range(5):
                if g[row][col] != '#':
                    continue
                for sy in range(scale):
                    for sx in range(scale):
                        px, py = x+col*scale+sx, oy+row*scale+sy
                        _put(im,px+1,py+1,(*TEXT_SHADOW,255))
                        _put(im,px,py,(*TEXT_CREAM,255))
        x += 6*scale

def _render_devvit_icon():
    """1024×1024 Reddit marketing icon — WITCH / HUNT / ONLINE in circle frame."""
    size = 1024
    bg, bg_stripe = (26, 18, 24), (34, 24, 32)
    plaque, plaque_mid, plaque_lite = (58, 31, 46), (74, 40, 56), (96, 52, 70)
    iron, iron_dark = (90, 98, 116), (45, 50, 62)
    gold, gold_lite, gold_dark = (212, 160, 48), (248, 208, 96), (168, 120, 32)
    cross_px = (72, 62, 78)
    im = Image.new("RGBA", (size, size), (0, 0, 0, 255))
    for y in range(size):
        for x in range(size):
            c = bg if ((x - y) // 12) % 2 == 0 else bg_stripe
            _put(im, x, y, c)
    cx = cy = size // 2
    ring_r = 388
    for px, py in ((72, 72), (size - 72, 72), (72, size - 72), (size - 72, size - 72)):
        for d in range(-6, 7):
            _put(im, px + d, py, gold_lite)
            _put(im, px, py + d, gold_lite)
    for deg in range(0, 360, 10):
        rad = math.radians(deg)
        _put(im, int(cx + math.cos(rad) * ring_r), int(cy + math.sin(rad) * ring_r), cross_px)
        for d in (-2, -1, 0, 1, 2):
            if abs(d) != 2:
                continue
            x = int(cx + math.cos(rad) * ring_r) + d
            y = int(cy + math.sin(rad) * ring_r)
            _put(im, x, y, cross_px)
            _put(im, int(cx + math.cos(rad) * ring_r), int(cy + math.sin(rad) * ring_r) + d, cross_px)
    for deg in range(0, 360, 45):
        rad = math.radians(deg - 90)
        bx = int(cx + math.cos(rad) * (ring_r + 28))
        by = int(cy + math.sin(rad) * (ring_r + 28))
        for dy in range(-6, 7):
            for dx in range(-6, 7):
                if dx * dx + dy * dy <= 42:
                    d = abs(dx) + abs(dy)
                    col = (gold_lite, gold, gold_dark)[min(d // 2, 2)]
                    _put(im, bx + dx, by + dy, col)
    scale = 6
    line_h, gap = 7 * scale, 5 * scale
    lines = ["WITCH", "HUNT", "ONLINE"]
    block_h = len(lines) * line_h + (len(lines) - 1) * gap
    start_y = cy - block_h // 2
    max_tw = max(_text_width(line, scale) for line in lines)
    rw, rh = max_tw + 56, block_h + 48
    x0, y0 = cx - rw // 2, cy - rh // 2
    for y in range(y0, y0 + rh):
        for x in range(x0, x0 + rw):
            dx = (x - cx) / (rw / 2)
            dy = (y - cy) / (rh / 2)
            if dx * dx + dy * dy > 1.05:
                continue
            edge = x < x0 + 6 or y < y0 + 6 or x >= x0 + rw - 6 or y >= y0 + rh - 6
            if edge:
                _put(im, x, y, iron if (x + y) % 5 else iron_dark)
            else:
                s = (y + x // 8) % 7
                _put(im, x, y, [plaque, plaque, plaque_mid, plaque_mid, plaque_lite, plaque_lite, plaque][s])
    for i, line in enumerate(lines):
        _text(im, line, 0, start_y + i * (line_h + gap), scale, center_x=cx)
    DEVVIT_ICON.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(DEVVIT_ICON, format="PNG", optimize=True)
    print("ok devvit icon", DEVVIT_ICON, DEVVIT_ICON.stat().st_size)

def main():
    UI_KIT.mkdir(parents=True, exist_ok=True)
    plaque = _board(166,22)
    scale = 2
    tw = sum(6*scale if c != ' ' else 3*scale for c in 'WITCH HUNT') - scale
    logo = _board(tw+72, 7*scale+36)
    _text(logo, 'WITCH HUNT', 36, 18, scale)
    fav = _board(32,32)
    _text(fav, 'WH', (32 - (6*2+6*2+1*2))//2, 5, 2)
    fav16 = fav.resize((16,16), Image.Resampling.NEAREST)
    for name, img in [('witch-hunt-logo.png',logo),('title-plaque.png',plaque),('favicon-32.png',fav),('favicon-16.png',fav16)]:
        img.save(UI_KIT/name, optimize=True)
    fav.save(UI_KIT/'favicon.ico', format='ICO', sizes=[(16,16),(32,32)])
    fav.save(_CLIENT/'public'/'favicon.ico', format='ICO', sizes=[(16,16),(32,32)])
    for d in (_CLIENT/'public'/'assets'/'ui'/'kit', _REPO/'assets'/'ui'/'kit'):
        d.mkdir(parents=True, exist_ok=True)
        for n in ('witch-hunt-logo.png','title-plaque.png','favicon-32.png','favicon-16.png','favicon.ico'):
            (d/n).write_bytes((UI_KIT/n).read_bytes())
    print('ok', logo.size)

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--devvit-icon':
        _render_devvit_icon()
    else:
        main()

#!/usr/bin/env python3
"""Regenerate logo, title plaque, favicon, and Reddit Devvit icon (Pillow)."""
from __future__ import annotations
import sys
from pathlib import Path
from PIL import Image

_REPO = Path(__file__).resolve().parents[2]
_CLIENT = _REPO / "packages" / "client"
UI_KIT = _CLIENT / "public" / "ui-kit"
DEVVIT_ICON = _REPO / "packages" / "devvit-app" / "assets" / "icon.png"
DEVVIT_ICON_BASE = _REPO / "packages" / "devvit-app" / "assets" / "icon-base.png"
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
        x += (3 if ch == " " else 6) * scale

def _render_devvit_icon():
    """1024×1024 Reddit icon: original circle art (icon-base) + pixel title."""
    if not DEVVIT_ICON_BASE.is_file():
        raise SystemExit(f"missing {DEVVIT_ICON_BASE}")
    im = Image.open(DEVVIT_ICON_BASE).convert("RGBA")
    cx, cy = im.width // 2, im.height // 2
    scale = 5
    line_h, gap = 7 * scale, 4 * scale
    lines = ["WITCH", "HUNT", "ONLINE"]
    block_h = len(lines) * line_h + (len(lines) - 1) * gap
    start_y = cy - block_h // 2
    for i, line in enumerate(lines):
        _text(im, line, 0, start_y + i * (line_h + gap), scale, center_x=cx)
    DEVVIT_ICON.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(DEVVIT_ICON, format="PNG", optimize=True)
    print("ok devvit icon", DEVVIT_ICON, DEVVIT_ICON.stat().st_size)

def main():
    UI_KIT.mkdir(parents=True, exist_ok=True)
    plaque = _board(166, 22)
    main_scale = 2
    sub_scale = 2
    main_line = "WITCH HUNT"
    sub_line = "ONLINE"
    gap = 8
    main_h = 7 * main_scale
    sub_h = 7 * sub_scale
    block_h = main_h + gap + sub_h
    tw_main = _text_width(main_line, main_scale)
    tw_sub = _text_width(sub_line, sub_scale)
    board_w = max(tw_main, tw_sub) + 72
    board_w = max(board_w, 184)
    logo = _board(board_w, block_h + 40)
    start_y = 20
    cx = logo.width // 2
    _text(logo, main_line, 0, start_y, main_scale, center_x=cx)
    _text(logo, sub_line, 0, start_y + main_h + gap, sub_scale, center_x=cx)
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

#!/usr/bin/env python3
"""Crop circle-portrait faces from N-seat (seat 04) day sprites — teen faces south (inward)."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

# Game seatIndex 4 = cushion N, sprite faces inward (south toward hub).
PORTRAIT_SEAT = 4
OUT_SIZE = 128
# Upper fraction of opaque silhouette treated as head + shoulders for the crop.
HEAD_HEIGHT_FRAC = 0.42
# Square side vs character bbox width.
HEAD_WIDTH_FRAC = 0.58

TEEN_IDS = [f"T{i:02d}" for i in range(1, 13)]


def face_crop(im: Image.Image, out_size: int = OUT_SIZE) -> Image.Image:
    im = im.convert("RGBA")
    alpha = im.split()[3]
    bbox = alpha.getbbox()
    if not bbox:
        return im.resize((out_size, out_size), Image.Resampling.NEAREST)

    left, top, right, bottom = bbox
    cw, ch = right - left, bottom - top
    head_bottom = top + int(ch * HEAD_HEIGHT_FRAC)
    head_h = max(1, head_bottom - top)
    side = max(head_h, int(cw * HEAD_WIDTH_FRAC))
    cx = (left + right) // 2
    cy = top + head_h // 2
    x0 = max(0, cx - side // 2)
    y0 = max(0, cy - side // 2)
    x1 = min(im.width, x0 + side)
    y1 = min(im.height, y0 + side)
    if x1 - x0 < side:
        x0 = max(0, x1 - side)
    if y1 - y0 < side:
        y0 = max(0, y1 - side)
    crop = im.crop((x0, y0, x0 + side, y0 + side))
    return crop.resize((out_size, out_size), Image.Resampling.NEAREST)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "-i",
        "--input-dir",
        type=Path,
        default=Path("assets/teens"),
        help="Folder with t01_seat04_day.png etc.",
    )
    parser.add_argument(
        "-o",
        "--output-dir",
        type=Path,
        default=None,
        help="Portrait output dir (default: same as input)",
    )
    parser.add_argument(
        "--also",
        type=Path,
        action="append",
        default=[],
        help="Extra output directory (e.g. client public assets)",
    )
    parser.add_argument(
        "--preview",
        type=Path,
        default=None,
        help="Write a contact sheet of all portraits",
    )
    parser.add_argument("--seat", type=int, default=PORTRAIT_SEAT)
    args = parser.parse_args()

    seat_suffix = f"{args.seat:02d}"
    in_dir = args.input_dir
    out_dirs = [args.output_dir or in_dir, *args.also]
    out_dirs = [d for d in out_dirs if d is not None]

    portraits: list[tuple[str, Image.Image]] = []

    for teen in TEEN_IDS:
        slug = teen.lower()
        src = in_dir / f"{slug}_seat{seat_suffix}_day.png"
        if not src.is_file():
            print(f"skip missing {src}")
            continue
        portrait = face_crop(Image.open(src))
        portraits.append((teen, portrait))
        for out_dir in out_dirs:
            out_dir.mkdir(parents=True, exist_ok=True)
            dest = out_dir / f"{slug}_portrait.png"
            portrait.save(dest)
            print(f"wrote {dest}")

    if args.preview and portraits:
        cols = 4
        rows = (len(portraits) + cols - 1) // cols
        cell = OUT_SIZE + 8
        sheet = Image.new("RGBA", (cols * cell, rows * cell + 24), (24, 18, 32, 255))
        for i, (teen, im) in enumerate(portraits):
            col, row = i % cols, i // cols
            sheet.paste(im, (col * cell + 4, row * cell + 4))
        args.preview.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(args.preview)
        print(f"wrote preview {args.preview}")


if __name__ == "__main__":
    main()
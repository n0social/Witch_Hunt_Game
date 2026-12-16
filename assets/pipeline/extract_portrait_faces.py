#!/usr/bin/env python3
"""Extract face crops from seat 4 (N cushion, facing S) day sprites for portrait review.

Outputs draft PNGs — not wired to runtime {teenId}_portrait.png until art approves.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parents[2]
TEENS_DIR = REPO_ROOT / "assets" / "teens"
OUT_DIR = TEENS_DIR / "portrait-drafts"
SEAT_INDEX = 4  # N cushion · facing_8dir S toward hub

TEEN_META: list[tuple[str, str, str]] = [
    ("T01", "t01", "Marcus"),
    ("T02", "t02", "Courtney"),
    ("T03", "t03", "Brian"),
    ("T04", "t04", "Keisha"),
    ("T05", "t05", "Priya"),
    ("T06", "t06", "Brett"),
    ("T07", "t07", "Marissa"),
    ("T08", "t08", "Miguel"),
    ("T09", "t09", "Aisha"),
    ("T10", "t10", "David"),
    ("T11", "t11", "Stephanie"),
    ("T12", "t12", "Derek"),
]

FACE_H_RATIO = 0.42
FACE_W_RATIO = 0.74
OUT_PX = 128


def extract_face(src: Image.Image) -> Image.Image:
    im = src.convert("RGBA")
    bbox = im.getbbox()
    if not bbox:
        return im
    x0, y0, x1, y1 = bbox
    bw, bh = x1 - x0, y1 - y0
    face_h = max(1, int(bh * FACE_H_RATIO))
    face_w = max(1, int(bw * FACE_W_RATIO))
    cx = (x0 + x1) // 2
    left = max(0, cx - face_w // 2)
    top = y0
    face = im.crop((left, top, left + face_w, top + face_h))

    fw, fh = face.size
    scale = OUT_PX / max(fw, fh)
    nw = max(1, int(fw * scale))
    nh = max(1, int(fh * scale))
    resized = face.resize((nw, nh), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (OUT_PX, OUT_PX), (0, 0, 0, 0))
    ox = (OUT_PX - nw) // 2
    oy = max(0, (OUT_PX - nh) // 2 - int(OUT_PX * 0.06))
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: list[dict[str, str]] = []

    for teen_id, slug, name in TEEN_META:
        src_path = TEENS_DIR / f"{slug}_seat{SEAT_INDEX:02d}_day.png"
        if not src_path.is_file():
            raise SystemExit(f"Missing source sprite: {src_path}")
        face = extract_face(Image.open(src_path))
        out_name = f"{slug}_face_draft.png"
        out_path = OUT_DIR / out_name
        face.save(out_path)
        manifest.append(
            {
                "teenId": teen_id,
                "name": name,
                "sourceSprite": f"{slug}_seat{SEAT_INDEX:02d}_day.png",
                "seatIndex": str(SEAT_INDEX),
                "cushion": "N",
                "facing": "S (toward hub)",
                "draftPortrait": f"portrait-drafts/{out_name}",
                "runtimeTarget": f"{slug}_portrait.png",
            }
        )

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )

    cols, rows = 4, 3
    cell = OUT_PX + 36
    label_h = 28
    sheet = Image.new("RGBA", (cols * cell, rows * (cell + label_h)), (24, 18, 32, 255))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 11)
        small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 9)
    except OSError:
        font = ImageFont.load_default()
        small = font

    for i, entry in enumerate(manifest):
        col, row = i % cols, i // cols
        face = Image.open(OUT_DIR / Path(entry["draftPortrait"]).name)
        x = col * cell + (cell - OUT_PX) // 2
        y = row * (cell + label_h) + 8
        sheet.paste(face, (x, y), face)
        tx = col * cell + 8
        ty = y + OUT_PX + 4
        draw.text((tx, ty), entry["teenId"], fill=(245, 235, 220, 255), font=font)
        draw.text((tx, ty + 12), entry["name"], fill=(201, 168, 108, 255), font=small)

    sheet_path = OUT_DIR / "portrait-review-sheet.png"
    sheet.save(sheet_path)

    md_lines = [
        "# Portrait face drafts (review only)",
        "",
        "Captured from **seat 4 (N cushion, facing S)** day sprites — not installed as runtime portraits yet.",
        "",
        f"Review sheet: [`portrait-review-sheet.png`](./portrait-review-sheet.png)",
        "",
        "| Teen | Name | Source sprite | Draft file | Runtime target (when approved) |",
        "| --- | --- | --- | --- | --- |",
    ]
    for e in manifest:
        md_lines.append(
            f"| {e['teenId']} | {e['name']} | `{e['sourceSprite']}` | [`{Path(e['draftPortrait']).name}`](./{Path(e['draftPortrait']).name}) | `{e['runtimeTarget']}` |"
        )
    md_lines.extend(
        [
            "",
            "Re-run extraction after sprite updates:",
            "",
            "```bash",
            "python3 assets/pipeline/extract_portrait_faces.py",
            "```",
            "",
        ]
    )
    (OUT_DIR / "README.md").write_text("\n".join(md_lines), encoding="utf-8")

    print(f"Wrote {len(manifest)} drafts to {OUT_DIR}")
    print(f"Sheet: {sheet_path}")


if __name__ == "__main__":
    main()
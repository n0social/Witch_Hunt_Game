#!/usr/bin/env python3
"""Generate witch sprite sheet + demo GIF for Witch Hunt (Witch / role_id acolyte, Coven Mother)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "generated"
ARTIFACTS = Path("/opt/cursor/artifacts")

# Character-design palette
OL = (0x1A, 0x1A, 0x2E)  # outline
ROBE = (0x1A, 0x15, 0x28)
ROBE_H = (0x2D, 0x25, 0x40)  # fold / highlight
HOOD_MID = (0x22, 0x1C, 0x32)
CUFF = (0x3D, 0x9A, 0x5C)
VOID = (0x0D, 0x0D, 0x12)  # hood interior
HAND = (0xC4, 0xA8, 0x90)
SHOE = (0x12, 0x10, 0x1A)
SKIN_SIL = (0x0D, 0x0D, 0x12)  # teen silhouette
RIM_SIL = (0x2A, 0x2A, 0x35)
FLASH_W = (0xE8, 0xE0, 0xFF)
FLASH_P = (0x7B, 0x52, 0xB8)
GLOW_G = (0x4A, 0xC4, 0x78)
CROWN = (0x8A, 0x6A, 0x3A)
VEIL_L = (0xD4, 0xC4, 0xB0)
VEIL_D = (0xA8, 0x98, 0x88)
TRANSPARENT = (0, 0, 0, 0)

W, H = 32, 32


def blank_rgba() -> Image.Image:
    return Image.new("RGBA", (W, H), TRANSPARENT)


def px(img: Image.Image, x: int, y: int, color) -> None:
    if 0 <= x < W and 0 <= y < H:
        img.putpixel((x, y), color + (255,) if len(color) == 3 else color)


def rect_fill(img: Image.Image, x0: int, y0: int, x1: int, y1: int, color) -> None:
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px(img, x, y, color)


def outline_rect(img: Image.Image, x0: int, y0: int, x1: int, y1: int) -> None:
    for x in range(x0, x1 + 1):
        px(img, x, y0, OL)
        px(img, x, y1, OL)
    for y in range(y0, y1 + 1):
        px(img, x0, y, OL)
        px(img, x1, y, OL)


def draw_feet(img: Image.Image, cx: int = 16) -> None:
    for dx, x in ((-3, cx - 3), (1, cx + 1)):
        rect_fill(img, x, 28, x + 2, 29, SHOE)
        px(img, x, 28, OL)
        px(img, x + 2, 28, OL)
        px(img, x, 30, OL)
        px(img, x + 2, 30, OL)


def draw_acolyte_front(pose: str = "idle") -> Image.Image:
    """Front / ¾-front Witch (`acolyte`) — hood void, green cuff on character's left wrist."""
    img = blank_rgba()
    # Hood peak
    px(img, 15, 2, OL)
    px(img, 16, 2, OL)
    for x in range(12, 21):
        px(img, x, 3, OL)
    px(img, 11, 4, OL)
    px(img, 20, 4, OL)
    # Hood body
    for y in range(4, 14):
        px(img, 10, y, OL)
        px(img, 21, y, OL)
    for x in range(11, 21):
        px(img, x, 4, HOOD_MID)
        px(img, x, 13, OL)
    for y in range(5, 13):
        for x in range(11, 21):
            px(img, x, y, VOID if y < 11 else ROBE)
    # Hood fold highlights
    for y in range(5, 10):
        px(img, 12, y, HOOD_MID)
    for y in range(6, 11):
        px(img, 19, y, ROBE_H)

    # Robe torso
    for y in range(14, 28):
        px(img, 9, y, OL)
        px(img, 22, y, OL)
    for y in range(14, 27):
        for x in range(10, 22):
            px(img, x, y, ROBE if x < 16 else ROBE_H)
    px(img, 10, 14, OL)
    px(img, 21, 14, OL)
    for x in range(10, 22):
        px(img, x, 27, OL)

    # Hands
    if pose == "idle":
        # steepled at chest
        for dy, c in ((0, HAND), (1, HAND)):
            px(img, 14, 17 + dy, c)
            px(img, 15, 17 + dy, c)
            px(img, 16, 16 + dy, c)
            px(img, 17, 16 + dy, c)
        px(img, 16, 15, OL)
        px(img, 15, 18, OL)
    elif pose == "kill":
        px(img, 13, 18, HAND)
        px(img, 14, 17, HAND)
        px(img, 15, 16, HAND)
        px(img, 16, 18, HAND)
        px(img, 17, 19, HAND)

    # Green cuff — left wrist (screen right)
    rect_fill(img, 19, 18, 21, 19, CUFF)
    px(img, 19, 17, OL)
    px(img, 21, 17, OL)
    px(img, 19, 20, OL)
    px(img, 21, 20, OL)
    px(img, 18, 18, OL)
    px(img, 18, 19, OL)
    px(img, 22, 18, OL)
    px(img, 22, 19, OL)

    # Right arm (screen left) tucked
    for y in range(16, 22):
        px(img, 9, y, ROBE)
        px(img, 10, y, ROBE_H)

    draw_feet(img)
    return img


def draw_acolyte_side() -> Image.Image:
    """¾ view — hood bump reads in profile."""
    img = blank_rgba()
    # Peak offset left (facing right)
    for y, xs in (
        (2, [18, 19]),
        (3, [17, 18, 19, 20]),
        (4, [15, 16, 17, 18, 19, 20, 21]),
    ):
        for x in xs:
            px(img, x, y, OL if y == 4 and x in (15, 21) else HOOD_MID)
    # Hood mass
    for y in range(5, 14):
        px(img, 14, y, OL)
        px(img, 22, y, OL if y > 5 else HOOD_MID)
    for y in range(5, 13):
        for x in range(15, 22):
            px(img, x, y, VOID if x < 20 and y < 11 else ROBE)
    for x in range(15, 22):
        px(img, x, 13, OL)

    # Body — asymmetric robe
    for y in range(14, 28):
        px(img, 12, y, OL)
        px(img, 21, y, OL)
    for y in range(14, 27):
        for x in range(13, 21):
            px(img, x, y, ROBE)
    px(img, 13, 18, ROBE_H)
    for x in range(13, 21):
        px(img, x, 27, OL)

    # Forward hand (char right / screen right)
    px(img, 20, 17, HAND)
    px(img, 21, 18, HAND)
    px(img, 20, 19, HAND)
    px(img, 19, 18, OL)

    # Cuff on forward arm
    rect_fill(img, 20, 20, 21, 21, CUFF)
    px(img, 20, 19, OL)
    px(img, 21, 22, OL)

    # Feet offset
    rect_fill(img, 14, 28, 16, 29, SHOE)
    rect_fill(img, 17, 28, 19, 29, SHOE)
    for x in (14, 16, 17, 19):
        px(img, x, 28, OL)
        px(img, x, 30, OL)

    return img


def draw_role_silhouette(acolyte_shape: bool = True) -> Image.Image:
    """Owner-night acolyte as single-fill + rim (readable hood bump)."""
    base = draw_acolyte_front()
    img = blank_rgba()
    for y in range(H):
        for x in range(W):
            if base.getpixel((x, y))[3] > 0:
                # rim if adjacent to transparent
                rim = False
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if nx < 0 or ny < 0 or nx >= W or ny >= H:
                        rim = True
                        break
                    if base.getpixel((nx, ny))[3] == 0:
                        rim = True
                        break
                px(img, x, y, RIM_SIL if rim else SKIN_SIL)
    return img


def draw_teen_silhouette() -> Image.Image:
    """Generic pilgrim teen blob for transform GIF start."""
    img = blank_rgba()
    # Chibi teen — round head, cloak bump
    for y in range(6, 27):
        for x in range(10, 22):
            dx, dy = abs(x - 16), abs(y - 12)
            if dx <= 5 and dy <= 6:
                edge = dx == 5 or dy == 6 or (y == 6 and abs(x - 16) <= 5)
                px(img, x, y, RIM_SIL if edge else SKIN_SIL)
    # legs
    rect_fill(img, 12, 22, 14, 27, SKIN_SIL)
    rect_fill(img, 18, 22, 20, 27, SKIN_SIL)
    px(img, 11, 22, RIM_SIL)
    px(img, 15, 22, RIM_SIL)
    px(img, 17, 22, RIM_SIL)
    px(img, 21, 22, RIM_SIL)
    draw_feet(img)
    return img


def draw_transform_frame(n: int) -> Image.Image:
    if n == 1:
        img = draw_teen_silhouette()
        for x in range(13, 19):
            px(img, x, 11, FLASH_P)
            px(img, x, 12, FLASH_W)
        return img
    if n == 2:
        img = blank_rgba()
        # burst flash
        for y in range(8, 24):
            for x in range(8, 24):
                if ((x + y + n) % 3) == 0:
                    px(img, x, y, FLASH_W if (x - 16) ** 2 + (y - 16) ** 2 < 40 else FLASH_P)
        # emerging hood
        for x in range(13, 19):
            px(img, x, 8, ROBE)
            px(img, x, 9, VOID)
        return img
  # frame 3: mostly formed acolyte, eyes still void
    img = draw_acolyte_front()
    overlay = blank_rgba()
    for y in range(10, 18):
        for x in range(12, 20):
            if (x + y) % 4 < 2:
                px(overlay, x, y, FLASH_P + (128,) if len(FLASH_P) == 3 else FLASH_P)
    return Image.alpha_composite(img, overlay.convert("RGBA") if overlay.mode != "RGBA" else overlay)


def draw_matriarch() -> Image.Image:
    """Coven Mother — crown + veil on acolyte base palette."""
    img = draw_acolyte_front()
    # Veil over right side of hood (screen left of face)
    for y in range(7, 14):
        for x in range(11, 16):
            if (x + y) % 2 == 0:
                px(img, x, y, VEIL_L)
            else:
                px(img, x, y, VEIL_D)
    # Crown on hood peak
    for x in range(13, 19):
        px(img, x, 1, CROWN)
        px(img, x, 0, OL)
    px(img, 12, 1, OL)
    px(img, 19, 1, OL)
    px(img, 15, 0, CROWN)
    px(img, 16, 0, CROWN)
    return img


def scale_nearest(img: Image.Image, factor: int) -> Image.Image:
    if factor == 1:
        return img
    return img.resize((img.width * factor, img.height * factor), Image.NEAREST)


def compose_sheet(cells: list[tuple[str, Image.Image]], cell_px: int = 32, scale: int = 2) -> Image.Image:
    label_h = 14
    margin = 4
    cw = cell_px * scale
    ch = cell_px * scale + label_h
    sheet = Image.new("RGBA", (len(cells) * (cw + margin) + margin, ch + margin), (0x24, 0x22, 0x2E, 255))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 8)
    except OSError:
        font = ImageFont.load_default()

    for i, (label, sprite) in enumerate(cells):
        ox = margin + i * (cw + margin)
        scaled = scale_nearest(sprite, scale)
        sheet.paste(scaled, (ox, margin + label_h), scaled)
        draw.text((ox + 2, margin), label, fill=(0xC8, 0xC0, 0xD8), font=font)
    return sheet


def add_glow_layer(base: Image.Image, pulse: float) -> Image.Image:
    """Subtle green cuff + hood pulse for idle animation."""
    out = base.copy()
    alpha = int(80 + 60 * pulse)
    glow = blank_rgba()
    for y in range(17, 21):
        for x in range(18, 23):
            if base.getpixel((x, y))[3] > 0:
                px(glow, x, y, GLOW_G + (alpha,))
    for y in range(2, 6):
        for x in range(13, 19):
            if base.getpixel((x, y))[3] > 0 and pulse > 0.5:
                px(glow, x, y, FLASH_P + (int(40 * pulse),))
    return Image.alpha_composite(out, glow)


def build_gif(frames: list[Image.Image], duration_ms: int, path: Path) -> None:
    # Flatten to RGB for GIF
    rgb_frames = []
    for fr in frames:
        bg = Image.new("RGB", fr.size, (0x24, 0x22, 0x2E))
        bg.paste(fr, mask=fr.split()[3])
        rgb_frames.append(bg)
    rgb_frames[0].save(
        path,
        save_all=True,
        append_images=rgb_frames[1:],
        duration=duration_ms,
        loop=0,
        disposal=2,
        optimize=True,
    )


def bob_shift(img: Image.Image, dy: int) -> Image.Image:
    out = blank_rgba()
    out.paste(img, (0, dy), img)
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    ARTIFACTS.mkdir(parents=True, exist_ok=True)

    cells = [
        ("idle front", draw_acolyte_front("idle")),
        ("¾ side", draw_acolyte_side()),
        ("silhouette", draw_role_silhouette()),
        ("xfm 1", draw_transform_frame(1)),
        ("xfm 2", draw_transform_frame(2)),
        ("xfm 3", draw_transform_frame(3)),
        ("acolyte", draw_acolyte_front("idle")),
        ("matriarch", draw_matriarch()),
    ]

    sheet = compose_sheet(cells, scale=2)
    sheet_path = OUT / "witch-sprite-sheet.png"
    sheet.save(sheet_path)

    # GIF: teen sil → flash x3 → idle bob/glow
    gif_frames: list[Image.Image] = []
    teen = draw_teen_silhouette()
    for _ in range(4):
        gif_frames.append(teen)
    gif_frames.append(draw_transform_frame(1))
    gif_frames.append(draw_transform_frame(2))
    gif_frames.append(draw_transform_frame(3))
    acolyte = draw_acolyte_front()
    for i in range(8):
        pulse = (i % 4) / 3.0
        dy = -1 if i % 2 == 0 else 0
        framed = add_glow_layer(bob_shift(acolyte, dy), pulse)
        gif_frames.append(scale_nearest(framed, 2))

    gif_path = OUT / "witch-demo.gif"
    build_gif(gif_frames, duration_ms=180, path=gif_path)

    sheet.save(ARTIFACTS / "witch-sprite-sheet.png")
    build_gif(gif_frames, duration_ms=180, path=ARTIFACTS / "witch-demo.gif")

    readme = """# Generated witch assets (owner night form)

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
"""
    (OUT / "README.md").write_text(readme, encoding="utf-8")
    print(f"Wrote {sheet_path}")
    print(f"Wrote {gif_path}")


if __name__ == "__main__":
    main()
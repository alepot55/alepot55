#!/usr/bin/env python3
"""Draw the pictures the site shows outside its own pages: the icon of the tab and the link preview.

Run:    python3 scripts/profile/site.py
Needs:  pip install fonttools brotli pillow
"""
from PIL import Image, ImageDraw

from build import BOLD, LANDED, REPO, SANS, THEMES, num, pil

C = THEMES["light"]
LANES = (0.62, 0.38, 0.80, 0.50, 0.30, 0.68)  # six lanes of a tile, and where each one ends


def icon(side):
    """black while a lane runs, green while it waits"""
    im = Image.new("RGB", (side * 4, side * 4), "#ffffff")
    d = ImageDraw.Draw(im)
    row = side * 4 / len(LANES)
    gap = row * 0.14
    for i, end in enumerate(LANES):
        y0, y1, x = i * row + gap / 2, (i + 1) * row - gap / 2, end * side * 4
        d.rectangle([0, y0, x - gap / 2, y1], fill="#000000")
        d.rectangle([x + gap / 2, y0, side * 4, y1], fill=C["g"])
    return im.resize((side, side), Image.LANCZOS)


def icon_svg():
    row = 60 / len(LANES)
    g = row * 0.14
    bars = lambda x0, x1: "".join(f"M{num(x0(e))} {num(i * row + g / 2)}H{num(x1(e))}v{num(row - g)}H{num(x0(e))}z" for i, e in enumerate(LANES))
    ran, waits = bars(lambda e: 0, lambda e: e * 60 - g / 2), bars(lambda e: e * 60 + g / 2, lambda e: 60)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><path fill="#fff" d="M0 0h60v60H0z"/><path d="{ran}"/><path fill="{C["g"]}" d="{waits}"/></svg>\n'


def preview():
    """the first screen of the site in one picture: the name, the role, one square per landed patch"""
    k, w, h, m, side = 2, 1200, 630, 56, 124
    im = Image.new("RGB", (w * k, h * k), "#ffffff")
    d = ImageDraw.Draw(im)
    size = (w - 2 * m + 8) / BOLD.width("Alessandro Potenza", 1)
    d.text((k * (m - BOLD.bearing("A", size)), k * (m + 0.686 * size)), "Alessandro Potenza", font=pil(BOLD, size * k), fill="#000000", anchor="ls")
    x0, y0 = w - 7 * side, h - 3 * side  # seven to a row, to the right and bottom edges
    for i in range(len(LANDED)):
        x, y = x0 + i % 7 * side, y0 + i // 7 * side
        d.rectangle([k * (x + 4), k * (y + 4), k * (x + side + (i % 7 == 6)), k * (y + side + (i > 13))], fill=C["g"])
    words = [("Forward Deployed", SANS), ("AI Engineer", SANS), ("BCG X, Milan", SANS), None, (f"{len(LANDED)} patches", BOLD), ("landed in LLVM,", BOLD), ("Triton, PyTorch", BOLD)]
    y = y0 + 4 + 0.686 * 32
    for line in words:
        if line:
            d.text((k * (m - line[1].bearing(line[0][0], 32)), k * y), line[0], font=pil(line[1], 32 * k), fill="#000000", anchor="ls")
        y += 40 if line else 86
    return im.resize((w, h), Image.LANCZOS)


if __name__ == "__main__":
    (REPO / "public/icon.svg").write_text(icon_svg())
    icon(180).save(REPO / "public/apple-icon.png", optimize=True)
    preview().quantize(64).save(REPO / "public/preview.png", optimize=True)

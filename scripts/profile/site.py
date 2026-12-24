#!/usr/bin/env python3
"""Draw the pictures the site shows outside its own pages: the icon of the tab and the link preview.

Run:    python3 scripts/profile/site.py
Needs:  pip install fonttools brotli pillow
"""
import io, pathlib, re

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = "#00854a"  # --out by day, in app/globals.css


def num(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


class Face:
    """one static cut of the typeface of the site"""

    def __init__(self, **axes):
        self.font = font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm

    def width(self, s, size):
        return sum(self.glyphs[self.cmap[ord(c)]].width for c in s) * size / self.upm

    def bearing(self, c, size):
        pen = BoundsPen(self.glyphs)
        self.glyphs[self.cmap[ord(c)]].draw(pen)
        return pen.bounds[0] * size / self.upm


def pil(face, size):
    buf = io.BytesIO()
    face.font.flavor = None
    face.font.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, round(size))


BOLD, SANS, LINE = Face(wght=600, wdth=88), Face(wght=500, wdth=88), Face(wght=600, wdth=82)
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
        d.rectangle([x + gap / 2, y0, side * 4, y1], fill=OUT)
    return im.resize((side, side), Image.LANCZOS)


def icon_svg():
    row = 60 / len(LANES)
    g = row * 0.14
    bars = lambda x0, x1: "".join(f"M{num(x0(e))} {num(i * row + g / 2)}H{num(x1(e))}v{num(row - g)}H{num(x0(e))}z" for i, e in enumerate(LANES))
    ran, waits = bars(lambda e: 0, lambda e: e * 60 - g / 2), bars(lambda e: e * 60 + g / 2, lambda e: 60)
    # a dark tab strip gets --paper and --ink-area of the night in app/globals.css
    night = "<style>@media(prefers-color-scheme:dark){.p{fill:#000}.i{fill:#d0d0d0}}</style>"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">{night}<path class="p" fill="#fff" d="M0 0h60v60H0z"/><path class="i" d="{ran}"/><path fill="{OUT}" d="{waits}"/></svg>\n'


def preview(work=True):
    """the first screen of the site in one picture: who, the first line of the list with whose it is, and its figure. Without
    the `work` it is who alone, for the page of BCG X, which that work is not of.
    Their words for a screen reader are `preview` and `person` in lib/site.ts: change them together."""
    k, w, h, m = 2, 1200, 630, 56
    im = Image.new("RGB", (w * k, h * k), "#ffffff")
    d = ImageDraw.Draw(im)
    # the province of Viterbo, larger than the picture on the right
    svg = (REPO / "public/figures/province.svg").read_text()
    unit, left, top = 5.6, 470, -46
    for part, fill in () if not work else (("base", "#ededed"), ("kept1", "#9fd0b3"), ("kept2", "#5fb084"), ("kept3", OUT), ("kept4", "#00542e")):
        path = re.search(rf'id="{part}" d="([^"]+)"', svg)[1]
        for x, y, a, b in re.findall(r"M(\d+) (\d+)h(\d+)v(\d+)", path):
            x, y, a, b = map(int, (x, y, a, b))
            d.rectangle([round(k * (left + x * unit)), round(k * (top + y * unit)), round(k * (left + (x + a) * unit)) - 1, round(k * (top + (y + b) * unit)) - 1], fill=fill)

    words = [
        ("Alessandro Potenza", BOLD, 92, 122, 0.9, 0.28),
        ("Forward Deployed AI Engineer, BCG X, Milan", SANS, 34, 182, 1.0, 0.5),
        ("Where a", LINE, 92, 346, 0.84, 0.26),
        ("solar plant", LINE, 92, 434, 0.84, 0.26),
        ("may go", LINE, 92, 522, 0.84, 0.26),
        ("pvsite, independent work", SANS, 34, 574, 1.0, 0.5),
    ]
    if not work:
        words = [
            ("Alessandro", LINE, 216, 226, 0.84, 0.26),
            ("Potenza", LINE, 216, 412, 0.84, 0.26),
            ("Forward Deployed AI Engineer, BCG X, Milan", SANS, 50, 540, 1.0, 0.5),
        ]
    # a line of words has its own paper, which cuts the figure and not the line above
    for line, face, size, y, up, down in words:
        d.rectangle([0, k * (y - up * size), k * (m + face.width(line, size) + 0.16 * size), k * (y + down * size)], fill="#ffffff")
    for line, face, size, y, *_ in words:
        d.text((k * (m - face.bearing(line[0], size)), k * y), line, font=pil(face, size * k), fill="#000000", anchor="ls")
    return im.resize((w, h), Image.LANCZOS)


if __name__ == "__main__":
    (REPO / "public/icon.svg").write_text(icon_svg())
    icon(180).save(REPO / "public/apple-icon.png", optimize=True)
    preview().quantize(64).save(REPO / "public/preview.png", optimize=True)
    preview(work=False).quantize(64).save(REPO / "public/preview-person.png", optimize=True)

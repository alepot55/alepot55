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
OUT = "#00854a"  # --out, the same by day and at night in app/styles/theme.css
PAPER, INK, AREA = "#000000", "#e0e0e0", "#d0d0d0"  # --paper, --ink and --ink-area of the night


def num(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


class Face:
    """one static cut of the typeface of the site"""

    def __init__(self, **axes):
        self.font = font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm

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


LANES = (0.62, 0.38, 0.80, 0.50, 0.30, 0.68)  # six lanes of a tile, and where each one ends


def icon(side, paper="#ffffff", ink="#000000"):
    """one ink while a lane runs, green while it waits"""
    im = Image.new("RGB", (side * 4, side * 4), paper)
    d = ImageDraw.Draw(im)
    row = side * 4 / len(LANES)
    gap = row * 0.14
    for i, end in enumerate(LANES):
        y0, y1, x = i * row + gap / 2, (i + 1) * row - gap / 2, end * side * 4
        d.rectangle([0, y0, x - gap / 2, y1], fill=ink)
        d.rectangle([x + gap / 2, y0, side * 4, y1], fill=OUT)
    return im.resize((side, side), Image.LANCZOS)


def icon_svg():
    row = 60 / len(LANES)
    g = row * 0.14
    bars = lambda x0, x1: "".join(f"M{num(x0(e))} {num(i * row + g / 2)}H{num(x1(e))}v{num(row - g)}H{num(x0(e))}z" for i, e in enumerate(LANES))
    ran, waits = bars(lambda e: 0, lambda e: e * 60 - g / 2), bars(lambda e: e * 60 + g / 2, lambda e: 60)
    # a dark tab strip gets --paper and --ink-area of the night in app/styles/theme.css
    night = "<style>@media(prefers-color-scheme:dark){.p{fill:#000}.i{fill:#d0d0d0}}</style>"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">{night}<path class="p" fill="#fff" d="M0 0h60v60H0z"/><path class="i" d="{ran}"/><path fill="{OUT}" d="{waits}"/></svg>\n'


def preview():
    """the icon and the address, on the page at night. No work and no client is in it, so every page has the same one. LinkedIn
    has it too, beside the link to the site. Its words for a screen reader are `preview` in lib/site.ts: change them together."""
    k, w, h, left, side = 2, 1200, 630, 72, 128
    im = Image.new("RGB", (w * k, h * k), PAPER)
    im.paste(icon(side * k, PAPER, AREA), (left * k, (h - side) // 2 * k))
    face, size, x = Face(wght=400, wdth=82), 66, left + side + 36
    address = re.search(r'siteUrl = "https://([^"]+)"', (REPO / "lib/site.ts").read_text())[1]
    # the middle of its small letters is the middle of the icon
    middle = h / 2 + face.font["OS/2"].sxHeight * size / face.upm / 2
    ImageDraw.Draw(im).text((k * (x - face.bearing(address[0], size)), k * middle), address, font=pil(face, size * k), fill=INK, anchor="ls")
    return im.resize((w, h), Image.LANCZOS)


if __name__ == "__main__":
    (REPO / "public/icon.svg").write_text(icon_svg())
    icon(180).save(REPO / "public/apple-icon.png", optimize=True)
    preview().quantize(64).save(REPO / "public/preview.png", optimize=True)

"""Cut the fonts to what the site uses: weights 400 to 600, widths 82 to 100, Latin-1.

    python3 scripts/fonts.py Archivo[wdth,wght].woff2 ChivoMono[wght].woff2
    python3 scripts/fonts.py            only the last step, from the files already in app/fonts

The full files come from github.com/Omnibus-Type (OFL). The result goes to app/fonts: `-Variable`, with which
scripts/profile/build.py draws the README, and the same in two parts for the pages. `-Basic` has the characters of
English and comes with every page. `-Latin` has the others, and a browser asks for it at the first accent it meets:
the two ranges are in app/layout.tsx. Needs fonttools and brotli.
"""

import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = Path(__file__).parent.parent / "app" / "fonts"
JOBS = [
    ("Archivo-Variable.woff2", {"wght": (400, 400, 600), "wdth": (82, 100, 100)}),
    ("ChivoMono-Variable.woff2", {"wght": (400, 400, 500)}),
]

# with the space that does not break and the soft hyphen
BASIC = {*range(0x20, 0x7F), 0xA0, 0xAD}
LATIN = {*range(0xA1, 0x100), 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026} - BASIC


def cut(source, characters, name, axes=None):
    font = TTFont(source)
    options = Options()
    options.layout_features = ["kern", "mark", "ccmp", "locl"]
    subset = Subsetter(options)
    subset.populate(unicodes=characters)
    subset.subset(font)
    if axes:
        font = instantiateVariableFont(font, axes)
    font.flavor = "woff2"
    font.save(OUT / name)
    print(name, f"{(OUT / name).stat().st_size / 1024:.1f} KB")


if len(sys.argv) > 1:
    for source, (name, axes) in zip(sys.argv[1:], JOBS, strict=True):
        cut(source, BASIC | LATIN, name, axes)
for name, _ in JOBS:
    cut(OUT / name, BASIC, name.replace("Variable", "Basic"))
    cut(OUT / name, LATIN, name.replace("Variable", "Latin"))

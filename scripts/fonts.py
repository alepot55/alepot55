"""Cut the fonts to what the site uses: weights 400 to 600, widths 82 to 100, Latin-1.

    python3 scripts/fonts.py Archivo[wdth,wght].woff2 ChivoMono[wght].woff2

The full files come from github.com/Omnibus-Type (OFL). The result goes to app/fonts, and
scripts/profile/build.py draws the README with the same files. Needs fonttools and brotli.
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

for source, (name, axes) in zip(sys.argv[1:], JOBS, strict=True):
    font = TTFont(source)
    options = Options()
    options.layout_features = ["kern", "mark", "ccmp", "locl"]
    cut = Subsetter(options)
    cut.populate(unicodes=[*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026])
    cut.subset(font)
    font = instantiateVariableFont(font, axes)
    font.flavor = "woff2"
    font.save(OUT / name)
    print(name, f"{(OUT / name).stat().st_size / 1024:.0f} KB")

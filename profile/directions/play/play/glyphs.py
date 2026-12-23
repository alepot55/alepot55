#!/usr/bin/env python3
"""Turn the two cuts of Archivo used on the profile into outlines: play/glyphs.json.

Run once, and again only if the typeface of the site changes:
    python3 play/glyphs.py            (pip install fonttools brotli)

The workflow that redraws the board has no fonts and installs nothing, so it reads the outlines.
"""
import json, pathlib

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
FONT = ROOT / "app/fonts/Archivo-Variable.woff2"
CUTS = {"text": dict(wght=500, wdth=86), "bold": dict(wght=600, wdth=86), "name": dict(wght=600, wdth=92), "slim": dict(wght=560, wdth=82)}
CHARS = [chr(c) for c in range(0x20, 0x7F)]


def kerning(font, names):
    pairs = {}
    for lookup in font["GPOS"].table.LookupList.Lookup:
        for sub in lookup.SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2:
                continue
            for a in (n for n in sub.Coverage.glyphs if n in names):
                if sub.Format == 1:
                    row = sub.PairSet[sub.Coverage.glyphs.index(a)].PairValueRecord
                    found = {r.SecondGlyph: r.Value1 for r in row}
                else:
                    records = sub.Class1Record[sub.ClassDef1.classDefs.get(a, 0)].Class2Record
                    found = {b: records[sub.ClassDef2.classDefs.get(b, 0)].Value1 for b in names}
                for b, value in found.items():
                    x = getattr(value, "XAdvance", 0) if value else 0
                    if x and b in names:
                        pairs.setdefault(names[a] + names[b], x)
    return pairs


out = {}
for cut, axes in CUTS.items():
    font = instantiateVariableFont(TTFont(FONT), axes)
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    names = {cmap[ord(c)]: c for c in CHARS}
    shapes = {}
    for c in CHARS:
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        glyphs[cmap[ord(c)]].draw(pen)
        shapes[c] = [round(glyphs[cmap[ord(c)]].width), pen.getCommands()]
    out[cut] = {"upm": font["head"].unitsPerEm, "glyphs": shapes, "kern": kerning(font, names)}
    print(cut, len(shapes), "glyphs", len(out[cut]["kern"]), "pairs")
(ROOT / "play/glyphs.json").write_text(json.dumps(out, separators=(",", ":")))

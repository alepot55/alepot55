#!/usr/bin/env python3
"""Draw the poster of the GitHub profile README, and write the README around it.

Run:    python3 profile/directions/poster/source/build.py             the drawings from the data, and README.md
        python3 profile/directions/poster/source/build.py --clip V    also the film of the room, by day and at night (ffmpeg)
Needs:  pip install fonttools brotli pillow

The first screen of the site, as pictures: the line of a work in the largest type, on a strip of paper that
cuts its figure. One square is one thing, and green is what came out. The words are in source/readme.md,
where {{name}} hangs a picture and {{one two}} hangs two that touch.

A drawing is made for a phone and, if it changes there, for the wide column. Each has a day and a night, and
a still if it moves. What moves is complete when it opens and for eight seconds or more of every loop, is
never empty, and is done in four. On GitHub an SVG has no scripts and no fonts, so words are outlines and motion is CSS.
"""
import html, json, math, pathlib, random, re, subprocess, sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
REPO = next(p for p in HERE.parents if (p / "data/figures").is_dir())
SITE = "https://alepot55.github.io/alepot55"

# The roles of app/globals.css, on the page of GitHub: white, or #0d1117. ink is a word, area is ink over a figure,
# which would glare at night. steps go from less to more, away from the page.
THEMES = {
    "light": dict(paper="#ffffff", ink="#000000", area="#000000", mute="#59636e", field="#ededed", raw="#cfcfcf", rest="#949494",
                  g="#00854a", word="#00854a", steps=("#9fd0b3", "#5fb084", "#00854a", "#00542e")),
    "dark": dict(paper="#0d1117", ink="#f0f6fc", area="#ced5dc", mute="#9198a1", field="#222932", raw="#363e48", rest="#6b747e",
                 g="#078f52", word="#3fc98a", steps=("#0c4a31", "#0a6a40", "#078f52", "#6bd6a5")),
}


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


# ---- type ---------------------------------------------------------------------------------------


def num(v, digits=2):
    s = f"{v:.{digits}f}"
    s = s.rstrip("0").rstrip(".") if "." in s else s
    return "0" if s == "-0" else s


class Face:
    """One static cut of the typeface of the site, set as outlines, kerned and tracked as on the site."""

    def __init__(self, tracking=0.0, **axes):
        self.font = font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
        self.tracking = tracking * self.upm
        gpos = font["GPOS"].table
        wanted = {i for f in gpos.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
        self.pairs = [getattr(s, "ExtSubTable", s) for i in sorted(wanted) for s in gpos.LookupList.Lookup[i].SubTable]

    def kern(self, a, b):
        for s in self.pairs:
            if a not in s.Coverage.glyphs:
                continue
            if s.Format == 1:
                for r in s.PairSet[s.Coverage.glyphs.index(a)].PairValueRecord:
                    if r.SecondGlyph == b:
                        return r.Value1.XAdvance if r.Value1 else 0
            else:
                v = s.Class1Record[s.ClassDef1.classDefs.get(a, 0)].Class2Record[s.ClassDef2.classDefs.get(b, 0)].Value1
                return getattr(v, "XAdvance", 0) if v else 0
        return 0

    def places(self, s, size):
        """each letter and its distance from the start, then the advance of the whole"""
        x, names = 0, [self.cmap[ord(c)] for c in s]
        for n, after in zip(names, names[1:] + [None]):
            yield n, x * size / self.upm
            x += self.glyphs[n].width + (self.tracking + self.kern(n, after) if after else 0)

    def bounds(self, glyph, size):
        pen = BoundsPen(self.glyphs)
        self.glyphs[glyph].draw(pen)
        return [v * size / self.upm for v in pen.bounds or (0, 0, 0, 0)]

    def ink(self, s, size):
        """from the left edge of the first letter to the right edge of the last"""
        at = list(self.places(s, size))
        return at[-1][1] + self.bounds(at[-1][0], size)[2] - self.bounds(at[0][0], size)[0]

    def path(self, s, x, y, size):
        """x is where the ink of the first letter starts"""
        pen, k, at = SVGPathPen(self.glyphs, ntos=lambda v: num(v, 2)), size / self.upm, list(self.places(s, size))
        x -= self.bounds(at[0][0], size)[0]
        for glyph, dx in at:
            self.glyphs[glyph].draw(TransformPen(pen, (k, 0, 0, -k, x + dx, y)))
        return pen.getCommands()


NAME = Face(-0.026, wght=600, wdth=100)  # the name
LINE = Face(-0.028, wght=600, wdth=82)  # the line of a work
BOLD = Face(0, wght=600, wdth=82)
TEXT = Face(0, wght=400, wdth=82)
CAP = 0.686  # height of a capital


# ---- a drawing ----------------------------------------------------------------------------------


def box(x, y, w, h):
    return f"M{num(x)} {num(y)}h{num(w)}v{num(h)}h{num(-w)}z"


SEEN, GONE = "visibility:visible", "visibility:hidden"
FULL = 846  # the README of a profile on a wide screen


class Sheet:
    """A drawing on the paper of the page. One for a phone is 360 wide, one for the wide column is in pixels."""

    def __init__(self, wide, theme):
        self.wide, self.c = wide, THEMES[theme]
        self.w, self.h = FULL if wide else 360, 0
        self.air = 12 if wide else 18  # over a drawing, which comes after the words of another
        self.type = 72 if wide else 46  # of the line of a work
        self.body, self.css = [], []

    def add(self, s):
        self.body.append(s)

    def rect(self, x, y, w, h, fill, extra=""):
        self.add(f'<path fill="{fill}"{extra} d="{box(x, y, w, h)}"/>')

    def text(self, s, x, y, size, fill=None, face=TEXT, right=False):
        assert size >= (17 if self.wide else 15.5), (s, size)  # 12 CSS px in the narrowest column of each
        if right:
            x -= face.ink(s, size)
        self.add(f'<path fill="{fill or self.c["ink"]}" d="{face.path(s, x, y, size)}"/>')
        return x + face.ink(s, size)

    def strip(self, s, x, y, size, face=TEXT, fill=None, pad=0.35):
        """a word on its own paper"""
        self.rect(x - pad * size, y - 0.86 * size, face.ink(s, size) + 2 * pad * size, 1.14 * size, self.c["paper"])
        return self.text(s, x, y, size, fill, face)

    def title(self, lines, size, across=lambda x: x, down=lambda y: y):
        """the line of a work, cut into the figure. across and down take an edge of the paper to the grid of the figure"""
        base, step = CAP * size, 0.96 * size
        d, y, strips = "", -9, []
        for i, s in enumerate(lines):
            tail = 0.26 if re.search("[gjpqy,]", s) else 0.14
            end = down(base + i * step + tail * size)
            strips.append((-9, y, 9 + across(LINE.ink(s, size) + 0.17 * size), end - y))
            d += box(*strips[-1])
            y = end
        self.add(f'<path fill="{self.c["paper"]}" d="{d}"/>')
        for i, s in enumerate(lines):
            self.text(s, 0, base + i * step, size, face=LINE)
        return strips

    def move(self, name, loop, frames, delay=0):
        """the class `name`, over and over. frames: (second, what it is then), in order"""
        steps = "".join(f"{num(t / loop * 100, 3)}%{{{what}}}" for t, what in frames)
        self.css.append(f".{name}{{animation:{name} {loop}s linear {num(delay)}s infinite}}@keyframes {name}{{{steps}}}")

    def svg(self, still=False):
        css = "" if still or not self.css else f'<style>{"".join(self.css)}</style>'
        body = "".join(self.body)
        if still:
            body = re.sub(r"<path data-moving[^>]*/>|<g data-moving.*?</g>", "", body)
            body = re.sub(r' (class|style)="[^"]*"', "", body)
        ground = f'<path fill="{self.c["paper"]}" d="M-9-30H{num(self.w + 9)}V{num(self.h + 9)}H-9z"/>'
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {num(-self.air)} {num(self.w)} {num(self.h + self.air)}" '
                f'width="{num(self.w)}" height="{num(self.h + self.air)}">{css}{ground}{body.replace(" data-moving", "")}</svg>\n')


# ---- the name -----------------------------------------------------------------------------------

ROLE = "Forward Deployed AI Engineer, BCG X, Milan"


def name(t):
    """edge to edge, and still"""
    t.air = 0
    if t.wide:
        size = 58
        y = CAP * size + 1
        t.text("Alessandro Potenza", 0, y, size, face=NAME)
        room = t.w - NAME.ink("Alessandro Potenza", size) - 34
        t.text(ROLE, t.w, y, min(26, room / TEXT.ink(ROLE, 1)), right=True)
        t.h = y + 0.24 * size
    else:
        size = t.w / NAME.ink("Alessandro Potenza", 1)
        y = CAP * size + 1
        t.text("Alessandro Potenza", 0, y, size, face=NAME)
        small = t.w / TEXT.ink(ROLE, 1)
        y += 0.36 * size + CAP * small
        t.text(ROLE, 0, y, small)
        t.h = y + 0.24 * small


# ---- the province of Viterbo --------------------------------------------------------------------


def cells(d):
    """the runs of a path of still.py, as (x, y, length)"""
    return [(int(x), int(y), int(n)) for x, y, n in re.findall(r"M(\d+) (\d+)h(\d+)", d)]


def joined(squares):
    """squares (x, y) as one path, neighbours in a row as one block"""
    blocks = []
    for x, y in sorted(squares, key=lambda p: (p[1], p[0])):
        if blocks and blocks[-1][1] == y and blocks[-1][0] + blocks[-1][2] == x:
            blocks[-1][2] += 1
        else:
            blocks.append([x, y, 1])
    return "".join(f"M{x} {y}h{n}v1h{-n}z" for x, y, n in blocks)


def viterbo(t):
    """every parcel is read from west to east: black goes in, green is what the law leaves"""
    c, m, t.air = t.c, data("viterbo"), 6
    # the window on the map: size of a cell, first column and row, height
    pitch, ox, oy, t.h = (6.4, -6, 6, 432) if t.wide else (3.6, 30, 24, 240)
    cols, rows = math.ceil(t.w / pitch), math.ceil(t.h / pitch)
    inside = lambda d: [(x + i - ox, y - oy) for x, y, n in cells(d) for i in range(n) if 0 <= x + i - ox < cols and 0 <= y - oy < rows]
    base, kept = inside(m["base"]), [inside(d) for d in m["kept"]]

    loop, start, sweep, thick, late = 13, 0.9, 2.7, 0.62, 0.16
    noise = random.Random(7)
    ragged = {(x, y): noise.gauss(0, 1.6) for x in range(cols) for y in range(rows)}
    bins = 54
    turn = lambda x, y: min(bins - 1, max(0, int((x + ragged[x, y] * (1 + 0.6 * math.sin(y / 5))) / cols * bins)))
    by = lambda squares: [[p for p in squares if turn(*p) == b] for b in range(bins)]
    when = lambda b: f'style="animation-delay:{num(start + b * sweep / bins)}s"'
    # a wide band, and halfway through the rest of the loop a thin one, which changes nothing
    t.move("k", loop, [(0, GONE), (0.001, SEEN), (thick, SEEN), (thick + 0.001, GONE), (7.5, GONE), (7.501, SEEN), (7.58, SEEN), (7.581, GONE), (loop, GONE)])
    t.move("g", loop, [(0, GONE), (thick + late, GONE), (thick + late + 0.001, SEEN), (loop, SEEN)])
    t.add(f'<g transform="scale({pitch})" shape-rendering="crispEdges"><path fill="{c["field"]}" d="{joined(base)}"/>')
    for fill, squares in zip(c["steps"], kept):
        t.add(f'<g fill="{fill}">' + "".join(f'<path class="g" {when(b)} d="{joined(s)}"/>' for b, s in enumerate(by(squares)) if s) + "</g>")
    t.add(f'<g data-moving fill="{c["area"]}" visibility="hidden">' + "".join(f'<path class="k" {when(b)} d="{joined(s)}"/>' for b, s in enumerate(by(base)) if s) + "</g></g>")
    t.title(["Where a solar", "plant may go"], t.type)



# ---- seven price zones --------------------------------------------------------------------------

ORDER = ["NORD", "CNOR", "CSUD", "SARD", "SUD", "CALA", "SICI"]


def grid(cols):
    """the zones as squares: {zone: [(column, row), ...]}, a square to the zone that has most of it"""
    z = data("zones")
    x0, y0, x1, y1 = z["box"]
    pitch, fine = (x1 - x0) / cols, 8
    rows = math.ceil((y1 - y0) / pitch)
    share = {}
    for a in z["zones"]:
        im = Image.new("L", (cols * fine, rows * fine))
        for ring in a["d"].split("M")[1:]:
            points = [tuple(map(float, p.split())) for p in ring.strip("zZ ").split("L")]
            ImageDraw.Draw(im).polygon([((x - x0) / pitch * fine, (y - y0) / pitch * fine) for x, y in points], fill=255)
        share[a["id"]] = im.resize((cols, rows), Image.BOX).load()
    out = {i: [] for i in ORDER}
    for r in range(rows):
        for q in range(cols):
            cover = {i: share[i][q, r] for i in ORDER}
            if sum(cover.values()) >= 128:
                out[max(cover, key=cover.get)].append((q, r))
    return rows, out


def italy(t):
    """black is the error of last week's price. From the south of each zone, green is the share the model removes"""
    c, cols = t.c, 44
    rows, zones = grid(cols)
    removed = {a["id"]: 1 - a["rmae"] for a in data("zones")["zones"]}
    pitch, top = (5.4, 54) if t.wide else (4.3, 44)
    t.w, edge = (FULL / 2, FULL / 2 - 4) if t.wide else (360, 360)  # half of the wide column. GitHub adds 20 pixels to the right of a picture that floats
    t.type = 54 if t.wide else 46
    left = edge - cols * pitch
    foot = top + rows * pitch
    t.h = foot + (30 if t.wide else 14)  # the picture floats, and GitHub gives that no margin
    t.add(f'<g transform="translate({num(left)} {num(top)}) scale({pitch})">')

    loop, start, apart, fall, wait, rise = 13, 1.3, 0.22, 0.3, 0.35, 1.3
    ink, n = [], 0
    for z, zone in enumerate(ORDER):
        squares = sorted(zones[zone], key=lambda p: (-p[1], p[0]))  # from the south, row by row
        green = squares[: round(removed[zone] * len(squares))]
        t.add(f'<path fill="{c["raw"]}" d="{joined(squares[len(green):])}"/><path fill="{c["g"]}" d="{joined(green)}"/>')
        here = sorted({r for _, r in squares})
        for i, r in enumerate(here):
            on = start + z * apart + i / len(here) * fall
            off = start + z * apart + fall + wait + (1 - i / len(here)) * rise
            again = 8.4 + (rows - r) / rows * 2.2  # and once more, one line of the grid from the south
            n += 1
            t.move(f"r{n}", loop, [(0, GONE), (on, GONE), (on + 0.001, SEEN), (off, SEEN), (off + 0.001, GONE), (again, GONE), (again + 0.001, SEEN), (again + 0.06, SEEN), (again + 0.061, GONE), (loop, GONE)])
            ink.append(f'<path class="r{n}" d="{joined([p for p in squares if p[1] == r])}"/>')
    t.add(f'<g data-moving fill="{c["area"]}" visibility="hidden">{"".join(ink)}</g>')
    mesh = "".join(f"M-1 {r}H{cols + 1}" for r in range(rows + 1)) + "".join(f"M{q} -1V{rows + 1}" for q in range(cols + 1))
    t.add(f'<path stroke="{c["paper"]}" stroke-width=".17" d="{mesh}"/></g>')
    t.title(["Power prices,", "96 hours", "ahead"], t.type)
    least, most = min(removed.values()), max(removed.values())
    size = 17.5 if t.wide else 16
    for i, (fill, words) in enumerate([(c["g"], f"{least:.0%} to {most:.0%}"), (None, "of the error removed,"), (None, "one hour ahead")]):
        y = foot - (2 - i) * size * 1.25 - 0.1 * size
        x = 0
        if fill:
            t.rect(0, y - CAP * size, CAP * size, CAP * size, fill)
            x = size
        t.text(words, x, y, size, face=BOLD if fill else TEXT)


# ---- 140 trials ---------------------------------------------------------------------------------


def runs(t):
    """seven tests, twenty trials. All seven are run again, one trial after the other. Black is a failure"""
    c = t.c
    cases = sorted((a["passed"] for a in data("trials")["cases"]), key=lambda s: s.count("0"))
    gap = 2
    if t.wide:
        line, t.type, step = ["AI agents,", "tested more", "than once"], 66, 28.4
        left, top, t.h = t.w - 20 * step + gap, 0, 7 * step - gap
    else:
        line, step = ["AI agents, tested", "more than once"], (t.w + gap) / 20
        left, top = 0, 1.9 * t.type - 2 * step  # the words take two rows
        t.h = top + 7 * step - gap
    side = step - gap

    loop, start, beat = 12, 0.9, 0.13
    t.css.append(".q,.f{transform-box:fill-box;transform-origin:center}")
    size = lambda k, how="ease-out": f"transform:scale({k});animation-timing-function:{how}"
    t.move("q", loop, [(0, size(1)), (0.12, size(0.2, "cubic-bezier(.3,1.6,.6,1)")), (0.5, size(1)), (loop, size(1))])
    t.move("f", loop, [(0, size(1)), (8.0, size(1)), (8.15, size(0.35, "cubic-bezier(.3,1.6,.6,1)")), (8.55, size(1)), (loop, size(1))])
    failed = 0
    for q in range(20):
        squares = {"1": "", "0": ""}
        for r, case in enumerate(cases):
            d = f'<path class="q" style="animation-delay:{num(start + q * beat + r * 0.035, 3)}s" d="{box(left + q * step, top + r * step, side, side)}"/>'
            if case[q] == "0":
                d = f'<g class="f" style="animation-delay:{num(failed * 0.12)}s">{d}</g>'
                failed += 1
            squares[case[q]] += d
        t.add(f'<g fill="{c["g"]}">{squares["1"]}</g>' + (f'<g fill="{c["area"]}">{squares["0"]}</g>' if squares["0"] else ""))
    assert failed == 8
    t.title(line, t.type,
            lambda x: left + max(-1, math.ceil((x - left) / step)) * step - gap / 2, lambda y: top + max(0, round((y - top) / step)) * step - gap / 2)


ROOM = 1200, 640  # pixels of the film of the room, and the shape of the drawing that touches it


# ---- one cell of a satellite image --------------------------------------------------------------


def landfill(t):
    """components/figures/grids.tsx, to scale: cells of 38.4 metres, and in one of them a heap of 7.5"""
    c, cell, metre = t.c, 38.4, 2.05
    x, y, heap = 126, 77.8, 7.5
    if t.wide:
        t.w, t.type, t.air = 360, 46, 0  # half of the column, as large as the room beside it
    t.h, side = ROOM[1] / ROOM[0] * t.w, cell * metre
    down = t.h - 3 * side  # the third row ends with the picture
    at = lambda q, r: (q * side, down + r * side)
    t.add(f'<svg width="{t.w}" height="{num(t.h)}">')
    for r in range(3):
        for q in range(5):
            a, b = at(q, r)
            w, h = min(side, t.w - a) - 2, min(side, t.h - b) - 2
            t.rect(a, b, w, h, c["field"])
    hot = (int(x // cell), int(y // cell))
    # the cell looks at the others and comes back. What the words hide is one move
    way = [(3, 2), (4, 2), (4, 1), (4, 0), (0, 0), (0, 1), (0, 2), (1, 2), (2, 2), (3, 2)]
    assert way[0] == way[-1] == hot
    loop, start, beat = 13, 1.0, 0.3
    place = lambda p: f"transform:translate({num((p[0] - hot[0]) * side)}px,{num((p[1] - hot[1]) * side)}px)"
    frames, a = [(0, place(hot))], start
    for p, after in zip(way, way[1:]):
        frames += [(a, place(p) + ";animation-timing-function:cubic-bezier(.65,0,.2,1)"), (a + beat * 0.95, place(after))]
        a += beat
    t.move("w", loop, frames + [(loop, place(hot))])
    a, b = at(*hot)
    t.rect(a, b, side - 2, side - 2, c["area"], ' class="w"')
    t.css.append(".h{transform-box:fill-box;transform-origin:center}")
    pop = lambda k: f"transform:scale({k});animation-timing-function:cubic-bezier(.3,0,.3,1)"
    end = start + (len(way) - 1) * beat
    t.move("h", loop, [(0, pop(1)), (end - 0.1, pop(1)), (end + 0.1, pop(1.7)), (end + 0.45, pop(1)), (9, pop(1)), (9.2, pop(1.5)), (9.5, pop(1)), (9.7, pop(1.5)), (10, pop(1)), (loop, pop(1))])
    t.rect(x * metre, down + y * metre, heap * metre, heap * metre, c["g"], ' class="h"')
    t.add("</svg>")
    t.title(["Landfills found", "from a satellite"], t.type)


# ---- one automaton, four languages --------------------------------------------------------------

# Table 2 of the paper: time relative to CUDA for the same automaton and algorithm on an RTX 4070, as in
# components/figures/relative.tsx. A square is a tenth of the time CUDA takes, so CUDA is one row.
LANGUAGES = [("Warp", 8.5, 9, "0.9x"), ("CUDA", 10, 10, "1x"), ("Gluon", 27, 27, "2.7x"), ("Triton", 60, 80, "6 to 8x")]


PAIR = ["One automaton, 4 GPU languages", "21 compiler patches landed"]


def pair(t):
    """a drawing that hangs beside another on a wide screen: half of the column, with half of the gutter. Its line is one, as long as the drawing"""
    t.w = FULL / 2 if t.wide else 360
    wide = t.w - 14 if t.wide else t.w
    t.type = wide / LINE.ink(PAIR[0], 1)
    return wide, 18 if t.wide else 16.5


def race(t):
    """all four start together, and a square is the same time for each"""
    c = t.c
    wide, size = pair(t)
    gap, between = 1.4, 14
    step = ((wide - 3 * between) / 4 + gap) / 10
    side, tower = step - gap, 10 * step - gap + between
    top = 1.02 * t.type + 1.2 * size  # under the line, and under the number of the tallest
    floor = top + 8 * step - gap
    t.h = floor + 1.36 * size
    loop, start, clear, beat = 13, 0.9, 0.5, 0.04
    used = set()
    for i, (word, least, most, times) in enumerate(LANGUAGES):
        left = i * tower
        spot = lambda n: (left + n % 10 * step, floor - (n // 10 + 1) * step + gap)
        ghosts = "".join(box(*spot(n), side * min(1, most - n), side) for n in range(math.ceil(most)))
        t.add(f'<path data-moving fill="{c["field"]}" d="{ghosts}"/>')
        for n in range(math.ceil(most)):
            x, y = spot(n)
            sure = max(0, min(1, least - n))
            used.add(n)
            t.add(f'<g class="n{n}">' + (f'<path fill="{c["area"]}" d="{box(x, y, side * sure, side)}"/>' if sure else "")
                  + (f'<path fill="{c["rest"]}" d="{box(x + side * sure, y, side * (min(1, most - n) - sure), side)}"/>' if sure < min(1, most - n) else "") + "</g>")
        t.text(word, left, floor + 1.06 * size, size, face=BOLD)
        t.text(times, left, floor - math.ceil(most / 10) * step - 0.3 * size, size)
    for n in sorted(used):
        off, on = start + n * 0.004, start + clear + n * beat
        again = 8.6 + (n - 60) * 0.04
        ends = [(again, SEEN), (again + 0.001, GONE), (again + 0.3, GONE), (again + 0.301, SEEN)] if n >= 60 else []  # the part that varies
        t.move(f"n{n}", loop, [(0, SEEN), (off, SEEN), (off + 0.001, GONE), (on, GONE), (on + 0.001, SEEN), *ends, (loop, SEEN)])
    t.title(PAIR[:1], t.type)


# ---- the patches --------------------------------------------------------------------------------

LANDED = sorted(data("landed"), key=lambda p: (p["to"], p["repo"], p["n"]))
LIBRARIES = ["LLVM", "Triton", "PyTorch"]
assert [sum(p["repo"] == r for p in LANDED) for r in LIBRARIES] == [7, 7, 7]


def patches(t):
    """they land in the order they landed"""
    c = t.c
    wide, _ = pair(t)
    edge, first = t.w, t.w - wide
    size, gap, under = 22, 2, 1.02 * t.type + (6 if t.wide else 4)
    step = 36 if t.wide else 26
    t.h = under + 3 * step - gap
    side, left = step - gap, edge - 7 * step + gap
    loop, start, clear, beat, fly = 14, 1.6, 0.4, 0.115, 0.38
    t.css.append("[class^=p]{transform-box:fill-box;transform-origin:center}")
    count = dict.fromkeys(LIBRARIES, 0)
    ghosts, body = "", ""
    for i, p in enumerate(LANDED):
        row, q = LIBRARIES.index(p["repo"]), count[p["repo"]]
        count[p["repo"]] += 1
        x, y = left + q * step, under + row * step
        ghosts += box(x, y, side, side)
        off, on = start + (6 - q + row) * 0.03, start + clear + i * beat
        again = 9.2 + i * 0.06
        away = f"transform:translateX({num(edge - x + 4)}px) scale(1)"
        home = "transform:translateX(0) scale(1)"
        t.move(f"p{i}", loop, [(0, f"{SEEN};{home}"), (off, f"{SEEN};{home}"), (off + 0.001, f"{GONE};{away}"), (on, f"{GONE};{away}"),
                               (on + 0.001, f"{SEEN};{away};animation-timing-function:cubic-bezier(.2,.7,.2,1)"), (on + fly, f"{SEEN};{home}"),
                               (again, f"{SEEN};{home};animation-timing-function:ease-in"), (again + 0.14, f"{SEEN};transform:translateX(0) scale(.5);animation-timing-function:cubic-bezier(.3,1.6,.6,1)"),
                               (again + 0.5, f"{SEEN};{home}"), (loop, f"{SEEN};{home}")])
        body += f'<path class="p{i}" d="{box(x, y, side, side)}"/>'
    t.add(f'<path data-moving fill="{c["field"]}" d="{ghosts}"/><g fill="{c["g"]}">{body}</g>')
    for row, word in enumerate(LIBRARIES):
        t.text(word, first, under + row * step + side / 2 + CAP * size / 2, size, face=BOLD)
    if first:
        t.add(f'<g transform="translate({num(first)} 0)">')
    t.title(PAIR[1:], t.type)
    if first:
        t.add("</g>")


# ---- the room -----------------------------------------------------------------------------------

# The clip of the thesis is 1518 by 858, and its last lines hold the axes of the viewer. These frames cross the
# living room, from the sofa to the piano, and are the sharpest of the clip. The camera goes and comes back. It
# slows down at both ends by showing a frame for longer: a frame made between two would not come from the map.
FROM, TO, OPENS, RATE, SLOW = 187, 268, 202, 20, [6, 5, 4, 3, 3, 2, 2, 2]
LINES = ["Rooms rebuilt", "from a video"]


def words_over(theme):
    """the line of the work on its strip of paper, as a picture to lay on a frame"""
    from PIL import ImageFont

    c, fine = THEMES[theme], 4
    t = Sheet(False, theme)
    k = ROOM[0] / t.w * fine
    im = Image.new("RGBA", (ROOM[0] * fine, ROOM[1] * fine))
    draw = ImageDraw.Draw(im)
    face = HERE / ".line.ttf"
    LINE.font.flavor = None
    LINE.font.save(face)
    font = ImageFont.truetype(str(face), round(t.type * k))
    face.unlink()
    strips = t.title(LINES, t.type)
    for x, y, w, h in strips:
        draw.rectangle([x * k, y * k, (x + w) * k, (y + h) * k], fill=c["paper"])
    for i, s in enumerate(LINES):
        at = list(LINE.places(s, t.type))
        x = -LINE.bounds(at[0][0], t.type)[0]
        for letter, (_, dx) in zip(s, at):
            draw.text(((x + dx) * k, (CAP + i * 0.96) * t.type * k), letter, font=font, fill=c["ink"], anchor="ls")
    return im.resize(ROOM, Image.LANCZOS)


def frames(clip):
    n, (w, h) = TO - FROM + 1, ROOM
    cut = f"trim=start_frame={FROM}:end_frame={TO + 1},setpts=PTS-STARTPTS,crop=1514:808:2:0,scale={w}:{h}:flags=lanczos,unsharp=5:5:0.5:5:5:0"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", clip, "-vf", cut, "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, check=True).stdout
    assert len(raw) == n * w * h * 3
    shots = [Image.frombytes("RGB", ROOM, raw[i * w * h * 3:(i + 1) * w * h * 3]) for i in range(n)]
    there = [i for i in range(n) for _ in range((SLOW + [1] * n)[min(i, n - 1 - i)])]
    start = there.index(OPENS - FROM)  # the film opens on the frame that is also the still
    return [shots[i] for i in (there + there[::-1])[start:] + there[:start]]


def film(clip):
    """an AVIF by day and one at night: the strip has the colour of the page"""
    shots = frames(clip)
    for theme in THEMES:
        over = words_over(theme)
        to = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "{}x{}".format(*ROOM), "-r", str(RATE), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=pc",
                               "-c:v", "libsvtav1", "-preset", "3", "-crf", "36", "-g", "600", "-pix_fmt", "yuv420p10le", "-color_range", "pc", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1",
                               "-svtav1-params", "tune=0", "-loop", "0", "-f", "avif", str(OUT / f"room-{theme}.avif")], stdin=subprocess.PIPE)
        for i, im in enumerate(shots):
            im = im.convert("RGBA")
            im.alpha_composite(over)
            im = im.convert("RGB")
            to.stdin.write(im.tobytes())
            if i == 0:
                im.save(OUT / f"room-{theme}-still.webp", "WEBP", quality=84, method=6)
        to.stdin.close()
        assert to.wait() == 0


# ---- the README ---------------------------------------------------------------------------------

# name: (drawing, link, its part of the width on a wide screen, side it floats to or top, what it shows)
PICTURES = {
    "name": (name, "/", 1, "top", f"Alessandro Potenza, {ROLE}"),
    "viterbo": (viterbo, "/projects/pvsite/", 1, "top", "Where a solar plant may go. Map of the province of Viterbo in squares of 600 metres. A band reads it from west to east and leaves in green the land the law opens."),
    "italy": (italy, "/projects/energy-forecast/", 0.5, "left", "Power prices, 96 hours ahead. Map of Italy in seven price zones. In each, 61 to 66 percent is green, the share of the error the model removes one hour ahead."),
    "runs": (runs, "/projects/agentrial/", 1, "top", "AI agents, tested more than once. Seven rows of twenty squares, a trial each. 132 passed, 8 failed, and 6 of the 8 are in one test."),
    "landfill": (landfill, "/projects/perivallon-thesis/", 0.5, "top", "Landfills found from a satellite. A grid of cells 38 metres wide, one of them filled, with a green square of 7.5 metres in it."),
    "room": (None, "/projects/slam-gaussian-splatting/", 0.5, "top", "Rooms rebuilt from a video. The camera crosses a living room, from the sofa to the piano and back."),
    "race": (race, "/projects/gpufsm/", 0.5, "top", "One automaton, 4 GPU languages. Time in squares, relative to CUDA: Warp 0.85 to 0.9, CUDA 1, Gluon 2.7, Triton 6 to 8."),
    "patches": (patches, "/projects/upstream-compilers/", 0.5, "top", "21 compiler patches landed. Three rows of seven green squares: LLVM, Triton and PyTorch."),
}
WIDE = 1012  # px: from this window on, GitHub has two columns


def picture(key, moving, folder, end_line="\n"):
    """the first <source> that matches the reader wins, and what no <source> names is a phone by day"""
    _, link, share, side, alt = PICTURES[key]
    room, sources = key == "room", ""
    # An SVG inside <img> does not learn that the reader wants less motion, so the still file is chosen here
    kinds = [("-still", "webp"), ("", "avif"), ("-still", "webp")] if room else [("-still", "svg"), ("", "svg")] if key in moving else [("", "svg")]
    for n, (still, end) in enumerate(kinds):
        for screen in ("wide", "phone"):
            for theme in ("dark", "light"):
                asks = [f"(min-width: {WIDE}px)"] * (screen == "wide") + ["(prefers-color-scheme: dark)"] * (theme == "dark") + ["(prefers-reduced-motion: reduce)"] * (bool(still) and n == 0)
                file = f"{key}-{theme}{still}.{end}" if room else f"{key}-{screen}-{theme}{still}.{end}"
                if asks or end == "avif":
                    media = f' media="{" and ".join(asks)}"' if asks else ""
                    kind = ' type="image/avif"' if end == "avif" else ""
                    sources += f'<source{media}{kind} width="{num((share if screen == "wide" else 1) * 100)}%" srcset="{folder}/{file}">{end_line}'
    return f'<a href="{SITE}{link}"><picture>{end_line}{sources}<img src="{folder}/{file}" width="100%" align="{side}" alt="{html.escape(alt)}">{end_line}</picture></a>'


def readme(moving, path, folder):
    """a block starts with <p>, or the parser of GitHub breaks the <source> elements. Between two pictures that touch there is no space"""
    words = (HERE / "readme.md").read_text()
    assert sorted(" ".join(re.findall(r"\{\{([\w ]+)\}\}", words)).split()) == sorted(PICTURES), "every picture hangs once"
    hang = lambda keys: "<p>" + "".join(picture(k, moving, folder, "" if len(keys) > 1 else "\n") for k in keys) + "</p>"
    path.write_text(re.sub(r"\{\{([\w ]+)\}\}", lambda m: hang(m[1].split()), words))


if __name__ == "__main__":
    for old in OUT.glob("*.svg"):
        old.unlink()
    if "--clip" in sys.argv:
        film(sys.argv[sys.argv.index("--clip") + 1])
    moving, sizes = set(), {}
    for key, (draw, *_) in PICTURES.items():
        for screen in ("phone", "wide") if draw else ():
            for theme in THEMES:
                t = Sheet(screen == "wide", theme)
                draw(t)
                base = f"{key}-{screen}-{theme}"
                (OUT / f"{base}.svg").write_text(t.svg())
                sizes[base] = len(t.svg()) / 1024
                if t.css:
                    moving.add(key)
                    (OUT / f"{base}-still.svg").write_text(t.svg(still=True))
            print(f"{base}: {num(t.w)} by {num(t.h + t.air, 1)}, {sizes[base]:.0f} KB")
    readme(moving, OUT / "README.md", ".")
    assert max(sizes.values()) < 200
    print("files:", len(list(OUT.glob("*.*"))), f"{sum(f.stat().st_size for f in OUT.glob('*.*')) / 1024:.0f} KB")

#!/usr/bin/env python3
"""Draw the film of the GitHub profile, its calm version, and the README that shows them.

Run:    python3 scripts/profile/build.py          the film, its calm version and the README
        python3 scripts/profile/build.py CLIP     also the two clips of SplatSLAM, from the video of the thesis (ffmpeg)
Needs:  pip install fonttools brotli numpy

The film is the first screen of the site, moving: the same works in the same order, the words cut into the
figure, one crowd of 1,260 squares that leaves a figure and builds the next. 1,260 because the 140 runs of
agentrial are then nine squares each.

- A figure that stands is drawn exactly, from the same data as the site (`stand`). The crowd is there only
  while it flies: it takes over the shape and the colour of what it leaves, and gives way when the last
  square has landed.
- The crowd flies in 21 crews, one for each patch. A crew is a <path> for each colour, and a square in it
  is a stroke of almost no length with square ends: a place and nothing else to write, so the film weighs a third
  of what it did with outlines.
- A reader who asked the system for less motion gets the calm version (`calm`): the same five works, and nothing
  travels. A figure fades in as it was before, then what came out of it fades in, then the next work.
- No script. SMIL runs inside an <img>, and a reader that ignores it sees the first frame.

Every number comes from data/ and content/ in the repo. The words are in SCENES, the pace in SCRIPT, the
text around the film in words.md. Never edit the SVG files or README.md.
"""
import copy, functools, html, itertools, json, math, pathlib, re, subprocess, sys

import numpy as np
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[1]
OUT = REPO / "profile"
SITE = "https://alepot55.github.io/alepot55"

# The names of app/globals.css, on GitHub's two pages. `wall` is what went in, over a large part of the
# frame, `area` a few squares that differ, `field` what took no part, `rest` what is left, `out` what came
# out, `lit` the same in words. At night the weight of a mark is the light it gives, so the wall is a grey.
THEMES = {
    "light": dict(
        paper="#ffffff", ink="#000000", mute="#59636e", dim="#8c959f", wall="#000000", area="#000000", rest="#cfcfcf", wait="#dedede",
        field="#e6e6e6", out="#00854a", lit="#00854a", out1="#9fd0b3", out2="#5fb084", out3="#00854a", out4="#00542e",
    ),
    "dark": dict(
        paper="#0d1117", ink="#f0f6fc", mute="#9198a1", dim="#69717b", wall="#56606b", area="#d5dbe2", rest="#4a525c", wait="#30373f",
        field="#2d333b", out="#00915a", lit="#45c58b", out1="#0b5236", out2="#077045", out3="#00955a", out4="#69d6a4",
    ),
}


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


LANDED = data("landed")  # in the order they landed
REPOS = ("LLVM", "Triton", "PyTorch")
assert [sum(p["repo"] == r for p in LANDED) for r in REPOS] == [7, 7, 7]
RUNS = sorted((c["passed"] for c in data("trials")["cases"]), key=lambda c: c.count("0"))  # the test that fails most is last
FAILED = [c.count("0") for c in RUNS]
assert len(RUNS) == 7 and {len(c) for c in RUNS} == {20} and sum(FAILED) == 8 and FAILED[-1] == 6
ZONES = data("zones")
# pvsite, content/projects/pvsite.md
READ, LEFT = 677534, 45728
# components/figures/grids.tsx, in metres: the cell of a classifier of 120 cm images, the median object and where it lies
CELL, HEAP, AT = 38.4, 7.5, (126, 77.8)

N, CREWS = 1260, len(LANDED)


# ---- type: the face of the site, set as outlines, because an <img> cannot load a font -----------


def num(v, digits=2):
    s = f"{v:.{digits}f}"
    return (s.rstrip("0").rstrip(".") if "." in s else s).replace("-0.", "-.").removeprefix("0") or "0"


class Face:
    def __init__(self, track=0, grid=1, **axes):
        self.track, self.grid = track, grid  # units between letters, and how coarse an outline may be: small type needs less
        self.font = font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
        self.pairs = [
            t
            for lookup in (font["GPOS"].table.LookupList.Lookup if "GPOS" in font else [])
            for t in (getattr(s, "ExtSubTable", s) for s in lookup.SubTable)
            if t.LookupType == 2
        ]

    def kern(self, a, b):
        for t in self.pairs:
            if a not in t.Coverage.glyphs:
                continue
            if t.Format == 1:
                for r in t.PairSet[t.Coverage.glyphs.index(a)].PairValueRecord:
                    if r.SecondGlyph == b:
                        return getattr(r.Value1, "XAdvance", 0) or 0
            else:
                v = t.Class1Record[t.ClassDef1.classDefs.get(a, 0)].Class2Record[t.ClassDef2.classDefs.get(b, 0)].Value1
                if v and getattr(v, "XAdvance", 0):
                    return v.XAdvance
        return 0

    def places(self, text, track=None):
        """(glyph, where it starts) in font units, and where the line ends"""
        names, x, out = [self.cmap[ord(c)] for c in text], 0, []
        for i, g in enumerate(names):
            out.append((g, x))
            x += self.glyphs[g].width + (self.kern(g, names[i + 1]) + (self.track if track is None else track) if i + 1 < len(names) else 0)
        return out, x


    def width(self, text, size, track=None):
        return self.places(text, track)[1] * size / self.upm

    def edge(self, text):
        """where the black of a line starts, in font units"""
        return self.bounds(text[0])[0]

    def ink(self, text):
        """how wide the black of a line is, in font units"""
        places, _ = self.places(text)
        return places[-1][1] + self.bounds(text[-1])[1] - self.edge(text)

    def bounds(self, letter):
        g = self.font["glyf"][self.cmap[ord(letter)]]
        return g.xMin, g.xMax


SANS, TITLE = Face(grid=4, wght=500, wdth=88), Face(track=-22, wght=600, wdth=84)


def relative(strokes):
    """the outline of a letter with each point counted from the one before"""
    d, at, start = "", (0, 0), (0, 0)
    for op, points in strokes:
        if op == "qCurveTo":  # points between two controls are not written in the font
            controls, end = points[:-1], points[-1]
            middles = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(controls, controls[1:])]
            steps = [("q", (a, b)) for a, b in zip(controls, [*middles, end])]
        elif op == "closePath":
            d, at = d + "z", start
            continue
        else:
            steps = [("m" if op == "moveTo" else "l", points)]
        for letter, points in steps:
            points = [(round(x), round(y)) for x, y in points]
            for i, (x, y) in enumerate(points):
                dx, dy = x - at[0], y - at[1]
                d += (letter if not i else " " * (dx >= 0)) + f"{dx}{' ' * (dy >= 0)}{dy}"
            at = points[-1]
            start = at if letter == "m" else start
    return d


LETTERS = [a + b for a in ("", *"cdefgh") for b in "nopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"]  # the shortest names: a, b, m and z are taken


class Type:
    """the letters one file uses: each is drawn once and repeated"""

    def __init__(self):
        self.used = {}

    def set(self, face, text, x, y, size, fill=None, track=None):
        k, out = size / face.upm * face.grid, ""
        for g, dx in face.places(text, track)[0]:
            key = (id(face), g)
            if key not in self.used:
                pen = RecordingPen()
                face.glyphs[g].draw(TransformPen(pen, (1 / face.grid, 0, 0, -1 / face.grid, 0, 0)))
                self.used[key] = LETTERS[len(self.used)], relative(pen.value)
            name, d = self.used[key]
            if d:
                out += f'<use href="#{name}"' + (f' x="{round(dx / face.grid)}"' if round(dx) else "") + "/>"
        return f'<g{f" fill={chr(34)}{fill}{chr(34)}" if fill else ""} transform="translate({num(x)} {num(y)})scale({num(k, 4)})">{out}</g>'

    def defs(self):
        return "<defs>" + "".join(f'<path id="{i}" d="{d}"/>' for i, d in self.used.values() if d) + "</defs>"


# ---- the two cuts -------------------------------------------------------------------------------


class Cut:
    """a format of the film: its frame, where each figure stands in it, and the size of the words"""

    def __init__(self, narrow):
        self.narrow, self.name = narrow, "phone" if narrow else "wide"
        self.gap = 2  # between two squares of a figure
        if narrow:
            self.w, self.h = 360, 450
            self.title, self.lead, self.note, self.tag = 39, 38, 17.5, 16
            self.lines = ("Alessandro Potenza",)
            self.near, self.far = (-60, -42, 3.8), (0, 137, 2.449)  # the map of Viterbo: left, top, units in a cell of 600 m
            self.italy = 14, 134, 316, 0.9
            # where the name of each zone goes: left, base line, does the line end there
            self.tags = dict(NORD=(172, 196, 0), CNOR=(206, 240, 0), CSUD=(130, 288, 1), SUD=(244, 290, 0), CALA=(214, 384, 1), SICI=(218, 436, 0), SARD=(0, 398, 0))
            self.runs = 203, 0, 22.4  # left, top, pitch
            self.scene = -127, -17, 122  # left, top, side of a cell
            self.shelf = 0, 217, 51.9, 92  # left, top, pitch, from a row to the next
        else:
            self.w, self.h = 846, 440
            self.title, self.lead, self.note, self.tag = 33, 37, 19.5, 18.5
            self.lines = ("Alessandro", "Potenza")
            self.near, self.far = (214, -14, 4.7), (338, 0, 3.45)
            self.italy = 426, 0, 440, 1
            self.tags = dict(NORD=(652, 84, 0), CNOR=(694, 150, 0), CSUD=(586, 232, 1), SUD=(750, 216, 0), CALA=(706, 350, 1), SICI=(724, 422, 0), SARD=(462, 366, 0))
            self.runs = 286, 244, 28
            self.scene = 32, -146, 176
            self.shelf = 307, 210, 77.4, 77.4
        # his name as wide as the frame on a phone. His role is the line of text over the film, which is there at every second
        self.size = self.w / TITLE.ink("Alessandro Potenza") * TITLE.upm if narrow else 104


# ---- the figures --------------------------------------------------------------------------------
# A square of the crowd is (centre x, centre y, side, colour when it lands, colour when it leaves, place in the queue).


def runs(d):
    return [(int(x), int(y), int(w)) for x, y, w in re.findall(r"M(\d+) (\d+)h(\d+)v1", d)]


def drawn(d):
    """the same cells as strokes one cell thick, each counted from the one before: a third of the characters"""
    out, px, py = "", 0, 0
    for x, y, w in runs(d):
        out += f"m{x - px}{' ' * (y >= py)}{y - py}h{w}"
        px, py = x + w, y
    return out


def tile(x, y, w, n, *rest):
    """n squares that make one, each a hair over the next so that no light comes through. Those left over stand behind"""
    k = math.isqrt(n)
    over = 1 if k > 1 else 0
    side = (w + (k - 1) * over) / k
    out = [(x + side / 2 + c * (side - over), y + side / 2 + r * (side - over), side) for c in range(k) for r in range(k)]
    return [(*q, *rest) for q in out + [out[i % len(out)] for i in range(n - k * k)]]


def raster(whole, cells):
    """the grid that covers a shape with as many squares as asked: the squares, their side, and a function that measures on that grid"""

    def grid(side, ox, oy):
        def measure(mask):
            h, w = mask.shape
            H, W = -(-(h + oy) // side), -(-(w + ox) // side)
            return np.pad(mask, ((oy, H * side - h - oy), (ox, W * side - w - ox))).reshape(H, side, W, side).mean((1, 3))

        return measure

    ideal, best = math.sqrt(whole.sum() / cells), None
    for side in range(math.floor(ideal * 0.94), math.ceil(ideal * 1.07) + 1):
        for ox in range(0, side, max(1, side // 6)):
            for oy in range(0, side, max(1, side // 6)):
                measure = grid(side, ox, oy)
                edge = np.sort(measure(whole).ravel())[::-1]
                miss = abs(edge[cells - 1] - 0.5) + abs(edge[cells] - 0.5)  # cells more than half full, and no others
                if best is None or miss < best[0]:
                    best = miss, side, measure
    _, side, measure = best
    cover = measure(whole)
    return [(x, y) for y, x in sorted(np.ndindex(cover.shape), key=lambda c: -cover[c])[:cells]], side, measure


def home(cells):
    left, top = min(x for x, _ in cells), min(y for _, y in cells)
    return [(x - left, y - top) for x, y in cells]


@functools.cache
def zones():
    """the 949 squares of Italy, and the zone of each"""
    z = data("zones")
    left, top, right, bottom = z["box"]
    masks = []
    for a in z["zones"]:
        mask = np.zeros((math.ceil(bottom - top), math.ceil(right - left)))
        edges = []
        for ring in a["d"].split("M"):
            p = [tuple(map(float, q.split())) for q in ring.replace("Z", "").split("L") if q.strip()]
            edges += [(q, r) if q[1] < r[1] else (r, q) for q, r in zip(p, p[1:] + p[:1]) if q[1] != r[1]]
        for row in range(len(mask)):
            y = top + row + 0.5
            hits = sorted(x1 + (x2 - x1) * (y - y1) / (y2 - y1) - left for (x1, y1), (x2, y2) in edges if y1 <= y < y2)
            for q, r in zip(hits[::2], hits[1::2]):
                mask[row, round(q) : round(r)] = 1
        masks.append(mask)
    cells, _, measure = raster(np.maximum.reduce(masks), N)
    cover = [measure(m) for m in masks]
    return list(zip(home(cells), [max(range(7), key=lambda i: cover[i][y, x]) for x, y in cells]))


@functools.cache
def province():
    """the crowd over the province of Viterbo: (left, top, does the land come through), the side of a square, and how many squares
    each crew has. All in cells of the data, which are 600 metres. A crew is a few whole columns, so that the map can leave with it"""
    m, k = data("viterbo"), 6
    land, kept = np.zeros((2, m["h"], m["w"]))
    for x, y, w in runs(m["base"]):
        land[y, x : x + w] = 1
    for i, d in enumerate(m["kept"]):
        for x, y, w in runs(d):
            kept[y, x : x + w] = i + 1
    big = lambda a: np.kron(a, np.ones((k, k)))
    cells, side, measure = raster(big(land), N)
    dense = measure(big(kept))
    left, top = shift(big(land), cells, side)
    green = set(sorted(cells, key=lambda c: -dense[c[1], c[0]])[: round((kept > 0).sum() / land.sum() * N)])
    squares = [((left + x * side) / k, (top + y * side) / k, (x, y) in green) for x, y in cells]
    columns = [sum(x == c for x, _ in cells) for c in range(max(x for x, _ in cells) + 1)]
    best = {(0, 0): (0, [])}  # the most even split of the columns: (columns taken, crews made) -> (cost, sizes)
    for crew in range(CREWS):
        for (at, made), (cost, sizes) in [q for q in best.items() if q[0][1] == crew]:
            for to in range(at + 1, len(columns) + 1):
                n = sum(columns[at:to])
                new = cost + (n - N / CREWS) ** 2, sizes + [n]
                if (to, crew + 1) not in best or new[0] < best[to, crew + 1][0]:
                    best[to, crew + 1] = new
    return squares, side / k, best[len(columns), CREWS][1]


def shift(mask, cells, side):
    """where the first square of a grid lies on the mask it was measured on"""
    best = None
    for left in range(-side + 1, 1):
        for top in range(-side + 1, 1):
            n = sum(mask[max(0, top + y * side) : top + (y + 1) * side, max(0, left + x * side) : left + (x + 1) * side].sum() for x, y in cells)
            if best is None or n > best[0]:
                best = n, left, top
    return best[1:]


SIZES = province()[2]
STARTS = [sum(SIZES[:i]) for i in range(CREWS)]


def viterbo(cut, near=False):
    squares, side, _ = province()
    x0, y0, s = cut.near if near else cut.far
    return [(x0 + (x + side / 2) * s, y0 + (y + side / 2) * s, side * s + 1, "wall", "out1" if green else "field", x + y * 1e-4) for x, y, green in squares]


APART = {"NORD": (0, 0), "CNOR": (1, 1), "CSUD": (2, 2), "SUD": (3, 3), "CALA": (4, 4), "SICI": (3, 5), "SARD": (0, 3)}


def italy(cut):
    """seven zones, pulled apart. In each, green is the share of the error that the model removes, from the bottom up"""
    cells = zones()
    x0, y0, tall, gap = cut.italy
    step = tall / 150
    rows = max(y for (_, y), _ in cells) + 1
    p = math.floor((tall - 5 * step + gap) / rows * 4) / 4
    out = []
    for i, a in enumerate(ZONES["zones"]):
        mine = sorted((c for c, zone in cells if zone == i), key=lambda c: (-c[1], c[0]))
        green = round((1 - a["rmae"]) * len(mine))
        ax, ay = (v * step for v in APART[a["id"]])
        side = p - gap
        out += [(x0 + x * p + ax + side / 2, y0 + y * p + ay + side / 2, side, "wall", "out" if j < green else "rest", x + 0.7 * y, i) for j, (x, y) in enumerate(mine)]
    return out


def place(cut, test, run):
    """a run of agentrial: down the frame on a phone, across it on a wide screen"""
    x, y, p = cut.runs
    return (x + test * p, y + run * p) if cut.narrow else (x + run * p, y + test * p)


def agentrial(cut):
    """7 tests, 20 runs of each"""
    side = cut.runs[2] - cut.gap
    out = []
    for i, passed in enumerate(RUNS):
        for j, p in enumerate(passed):
            out += tile(*place(cut, i, j), side, 9, "wait", "out" if p == "1" else "area", j + i / 10)
    return out


def ground(cut):
    """the cells of the classifier that are in the frame, and the one with the heap: (left, top, is it the one)"""
    x0, y0, side = cut.scene
    hot = tuple(math.floor(v / CELL) for v in AT)
    cells = [(x0 + i * side, y0 + j * side, (i, j) == hot) for i in range(-3, 9) for j in range(-3, 9)]
    return [(x, y, h) for x, y, h in cells if x + side > 0 and y + side > 0 and x < cut.w and y < cut.h]


def heap(cut):
    x0, y0, side = cut.scene
    return x0 + AT[0] / CELL * side, y0 + AT[1] / CELL * side, HEAP / CELL * side


def landfill(cut):
    """a cell of 38.4 metres, the smallest place a classifier of 120 cm images can point at, and a heap of waste of 7.5 in it"""
    cells, side = ground(cut), cut.scene[2] - cut.gap
    k = math.isqrt((N - 12) // len(cells)) ** 2
    key = lambda x, y: (y if cut.narrow else x) + 0.3 * (x if cut.narrow else y)
    out = []
    for x, y, hot in cells:
        tone = "area" if hot else "field"
        out += [(*q[:3], tone, tone, key(*q[:2])) for q in tile(x, y, side, k)]
    x, y, w = heap(cut)
    return out + tile(x, y, w, N - len(out), "area", "out", key(x, y))


def shelf(cut):
    """a row for each project, and in it a square for each patch, in the order they landed"""
    x0, y0, p, row = cut.shelf
    seen = {r: 0 for r in REPOS}
    for patch in LANDED:
        r = patch["repo"]
        yield x0 + seen[r] * p, y0 + REPOS.index(r) * row, p - 1.5 * cut.gap
        seen[r] += 1


def patches(cut):
    return [q for i, (x, y, w) in enumerate(shelf(cut)) for q in tile(x, y, w, SIZES[i], "out", "out", i)]


# ---- the crews ----------------------------------------------------------------------------------


def assign(cost):
    """which goes where for the lowest total, by shortest augmenting paths"""
    n = len(cost)
    u, v, match = np.zeros(n + 1), np.zeros(n + 1), np.zeros(n + 1, int)
    cost = np.vstack([np.zeros(n), cost])
    for i in range(1, n + 1):
        match[0], j0 = i, 0
        low, back, used = np.full(n + 1, np.inf), np.zeros(n + 1, int), np.zeros(n + 1, bool)
        while True:
            used[j0] = True
            i0 = match[j0]
            cur = cost[i0] - u[i0] - v[1:]
            better = ~used[1:] & (cur < low[1:])
            low[1:][better], back[1:][better] = cur[better], j0
            free = np.where(used, np.inf, low)
            j1 = int(free[1:].argmin()) + 1
            delta = free[j1]
            u[match[used]] += delta
            v[used] -= delta
            low[~used] -= delta
            j0 = j1
            if match[j0] == 0:
                break
        while j0:
            match[j0] = match[back[j0]]
            j0 = back[j0]
    out = np.zeros(n, int)
    out[match[1:] - 1] = np.arange(n)
    return out


def shortest(places):
    """the same squares, in the order that takes the fewest characters to write"""
    orders = [sorted(range(len(p)), key=lambda i: (p[i][a], p[i][1 - a])) for p in places for a in (0, 1)]
    return min(([[p[i] for i in order] for p in places] for order in orders), key=lambda ps: sum(len(flying(p)) for p in ps))


def crews(stops):
    """groups of squares that are alike at every stop, with their places: (crew, what they look like, places)"""
    strips = [[sorted(cells, key=lambda c: c[5])[at : at + n] for at, n in zip(STARTS, SIZES)] for cells in stops]
    alike = lambda c: (round(c[2], 3), c[3], c[4])
    out = []
    for crew, n in enumerate(SIZES):
        # each square gets a rank: the rare looks of every stop go to the same squares, so a crew splits into few groups
        looks = []
        for strip in strips:
            count = {}
            for c in strip[crew]:
                count[alike(c)] = count.get(alike(c), 0) + 1
            looks.append([look for look in sorted(count, key=lambda q: -count[q]) for _ in range(count[look])])
        path = []
        for s, strip in enumerate(strips):
            cells = strip[crew]
            if not path:
                left = list(cells)
                path.append([left.pop(next(i for i, c in enumerate(left) if alike(c) == look)) for look in looks[0]])
                continue
            a, b = (np.array([c[:2] for c in side]) for side in (path[-1], cells))
            cost = ((a[:, None] - b[None]) ** 2).sum(2)
            cost += 1e9 * np.array([[alike(c) != look for c in cells] for look in looks[s]])
            path.append([cells[j] for j in assign(cost)])
        groups = {}
        for i in range(n):
            groups.setdefault(tuple(look[i] for look in looks), []).append(i)
        for look, squares in groups.items():
            out.append((crew, look, shortest([[at[i][:2] for i in squares] for at in path])))
    # the few that differ fly over the others of their crew
    out.sort(key=lambda g: (g[0], any(tone == "area" for _, *tones in g[1] for tone in tones)))
    return out


FINE, COARSE = 4, 2  # places are whole quarters of a unit in a figure that stands, and halves in the crowd


def dots(places):
    """a stroke of nearly no length for each square, each counted from the one before. A true zero is dropped by some readers"""
    d, px, py = "", 0, 0
    for x, y in places:
        dx, dy = round(x * FINE - px), round(y * FINE - py)
        d += f"m{dx}{' ' * (dy >= 0)}{dy}h.1"
        px, py = px + dx + 0.1, py + dy
    return d


def flying(places):
    """the same in the crowd, where a character is written 14,000 times: the stroke is half a unit long, and its width half of that less"""
    d, px, py = "", 0, 0
    for x, y in places:
        dx, dy = round(x * COARSE - 0.5 - px), round(y * COARSE - py)
        d += f"m{dx}{' ' * (dy >= 0)}{dy}h1"
        px, py = px + dx + 1, py + dy
    return d


def squares(places, side, colour, inner=""):
    """squares that stand still"""
    return f'<path stroke="{colour}" stroke-width="{num(side * FINE)}" d="{dots(sorted(places))}"' + (f">{inner}</path>" if inner else "/>")


# ---- the clock ----------------------------------------------------------------------------------

FLIGHT = 0.95  # seconds a crew travels
READING = 0.9, 3.1  # the first figure: when the line starts to cross it, and when it is across
TURN, PULL = 3.9, 1.3  # when his name gives way to the first work, and how long the map takes to come into the frame
# scene, seconds between the first crew and the last, seconds before the figure turns, seconds that takes, seconds it stands complete
SCRIPT = [
    (viterbo, 0.9, 0, 0, 0),
    (italy, 0.9, 0.1, 1.2, 3.2),
    (agentrial, 0.9, 0.1, 1.9, 2.9),
    (landfill, 0.8, 0.25, 0.3, 3.3),
    (patches, 1.5, 0, 0, 2.2),
]
SCENE = [s[0] for s in SCRIPT]
FIRST = TURN + PULL + 3.2  # when the province breaks up


def clock():
    """for each scene: when the last crew is there, when it turns, when it is complete, when it breaks up"""
    out = [(0, *READING, FIRST)]
    for _, spread, wait, turn, stand in SCRIPT[1:]:
        there = out[-1][3] + spread + FLIGHT
        out.append((there, there + wait, there + wait + turn, there + wait + turn + stand))
    return out, out[-1][3] + SCRIPT[0][1] + FLIGHT


TIMES, LOOP = clock()


def leaves(stop, crew):
    """when a crew leaves a scene for the next"""
    return TIMES[stop][3] + SCRIPT[(stop + 1) % len(SCRIPT)][1] * crew / (CREWS - 1)


def animate(what, stops, ease=None, tag="animate", extra="", begin=0, loop=None):
    """stops are (second, value). The first is at 0 and the last at the end of the loop. `ease` is a spline, "step" or nothing"""
    loop = loop or LOOP
    extra += f' begin="{num(begin)}s"' if begin else ""
    stops = [(max(0, min(t, loop)), v) for t, v in stops]
    stops = ([] if stops[0][0] == 0 else [(0, stops[0][1])]) + stops + ([] if stops[-1][0] == loop else [(loop, stops[-1][1])])
    if ease == "step":
        kept = [q for i, q in enumerate(stops) if i == 0 or q[1] != stops[i - 1][1]]
    else:
        kept = [q for i, q in enumerate(stops) if not (0 < i < len(stops) - 1 and stops[i - 1][1] == q[1] == stops[i + 1][1])]
    if len({v for _, v in kept}) == 1:
        return ""
    keys, mode = ";".join(num(t / loop, 4) for t, _ in kept), ""
    if ease == "step":
        mode = ' calcMode="discrete"'
    elif ease:
        flat = "0 0 1 1"
        mode = f' calcMode="spline" keySplines="{";".join(ease if a[1] != b[1] else flat for a, b in zip(kept, kept[1:]))}"'
    return f'<{tag} attributeName="{what}"{extra} dur="{num(loop)}s" repeatCount="indefinite"{mode} keyTimes="{keys}" values="{";".join(str(v) for _, v in kept)}"/>'


def on(a, b):
    """there between two seconds. Words and figures cut in and out, from one frame to the next"""
    return animate("opacity", [(0, 0), (a, 1), (b, 0)], "step")


SNAP, SLIDE = ".7 0 .1 1", ".5 0 .1 1"

# ---- the words ----------------------------------------------------------------------------------

# the title as on the site, in lines for a phone, then whose it is, then the key
SCENES = {
    viterbo: (("Where a solar", "plant may go"), "pvsite, for a renewable energy developer", [("field", f"{READ:,} parcels, province of Viterbo"), ("out", f"{LEFT:,} that the law leaves open")]),
    italy: (("Power prices in", "Italy's 7 zones"), "Energy Forecast IT, for the same developer", [("rest", "Error of last week's price"), ("out", "Removed 1 hour ahead, the easiest test")]),
    agentrial: (("AI agents,", "tested more", "than once"), "agentrial: 7 tests, 20 runs each", [("out", f"{140 - sum(FAILED)} runs passed"), ("area", f"{sum(FAILED)} failed, {FAILED[-1]} in one test")]),
    landfill: (("Landfills found", "from a satellite"), "Master's thesis", [("area", "The area a model points at, 38 m wide"), ("out", "A typical heap of waste, 7.5 m wide")]),
    patches: (("21 compiler", "patches landed"), "One square is one patch", []),
}


def wrap(text, face, size, width):
    """as few lines as it takes, and those as even as they can be"""

    def fill(width):
        lines = [""]
        for word in text.split(" "):
            longer = f"{lines[-1]} {word}".strip()
            if lines[-1] and face.width(longer, size) > width:
                lines.append(word)
            else:
                lines[-1] = longer
        return lines

    n = len(fill(width))
    while width > size and len(fill(width - 2)) == n:
        width -= 2
    return fill(width)


def strip(y, w, h):
    """a line of paper under a line of type: it cuts the figure"""
    return f"M0 {num(y)}h{num(w)}v{num(h)}H0z"


def heading(rows, y, size, lead, type_):
    """lines of large type: their strips, the letters, and where they end"""
    paper, words = "", ""
    for row in rows:
        paper += strip(y, TITLE.width(row, size) + size * 0.16, lead + 0.5)
        words += type_.set(TITLE, row, -TITLE.edge(row) * size / TITLE.upm, y + lead * 0.5 + size * 0.36, size)
        y += lead
    return paper, words, y


def notes(cut, scene, y, width, c, type_, instead=None):
    """whose it is and the key, on strips"""
    _, whose, key = SCENES[scene]
    whose = instead or whose
    size, lead = cut.note, cut.note * 1.3
    box, paper, words = round(size * 0.66), "", ""
    for tone, text in [(None, whose), *key]:
        x = box + 7 if tone else 0
        for i, row in enumerate(wrap(text, SANS, size, width - x)):
            base = y + lead * 0.5 + size * 0.35
            paper += strip(y, x + SANS.width(row, size) + 6, lead + 0.5)
            if tone and not i:
                words += f'<path fill="{c[tone]}" d="M0 {num(base - box)}h{box}v{box}h-{box}z"/>'
            words += type_.set(SANS, row, x, base, size, c["ink" if tone else "mute"])
            y += lead
    return paper, words, y


# ---- a figure that stands -----------------------------------------------------------------------
# Each is a function of the time if it moves, and the finished figure if it does not.


def stand_viterbo(cut, c, type_, moves):
    m = data("viterbo")
    whole = f'<path id="m" d="{drawn(m["base"])}"/>'
    land = f'<use href="#m" stroke="{c["field"]}"/>' + "".join(f'<path stroke="{c[f"out{i + 1}"]}" d="{drawn(d)}"/>' for i, d in enumerate(m["kept"]))
    inside = f'<defs>{whole}</defs><g transform="translate(0 .5)" fill="none">{{}}</g>'
    if not moves:
        x, y, s = cut.far
        return f'<g transform="translate({num(x)} {num(y)})scale({num(s, 4)})">{inside.format(land)}</g>'
    (nx, ny, ns), (fx, fy, fs) = cut.near, cut.far
    edges = [x for x, *_ in sorted(province()[0])]
    ends = [m["w"] if at == N else edges[at] for at in (a + n for a, n in zip(STARTS, SIZES))]  # where each crew ends, in cells
    last = len(SCRIPT) - 1
    # what is on the page: all of it, less a crew's columns as it leaves, and again as it lands
    gone = [(leaves(0, i), x) for i, x in enumerate(ends)]
    back = [(leaves(last, i) + FLIGHT - 0.02, x) for i, x in enumerate(ends)]
    whole = f'<clipPath id="a"><rect width="{m["w"]}" height="{m["h"]}">' + animate("x", [(0, 0), *((t, num(x)) for t, x in gone), (gone[-1][0] + 1, 0)], "step")
    whole += animate("width", [(0, m["w"]), *((t, num(m["w"] - x)) for t, x in gone), *((t, num(x)) for t, x in back)], "step") + "</rect></clipPath>"
    # the line crosses what the frame shows, from edge to edge
    a, b = -nx / ns, (cut.w - nx) / ns
    start, end = READING
    ahead = [(0, num(a)), (start, num(a)), (end, num(b)), (end + 0.02, m["w"]), (back[0][0] - 0.5, m["w"]), (back[0][0] - 0.48, num(a))]
    before = f'<clipPath id="b"><rect x="{num(a)}" width="{m["w"] * 2}" y="-1" height="{m["h"] + 2}">{animate("x", ahead)}</rect></clipPath>'
    line = f'<path fill="{c["lit"]}" opacity="0" d="M0-40v400h{num(2 / ns)}v-400z">{animate("transform", [(0, num(a)), (start, num(a)), (end, num(b))], None, "animateTransform", " type=\"translate\"")}{on(start, end)}</path>'
    wall = f'<g clip-path="url(#b)"><use href="#m" stroke="{c["wall"]}"/></g>'
    # the wall lies over the land that is not read yet, and is cut away with the line
    reset = back[0][0] - 0.5
    camera = lambda kind, near, far: animate("transform", [(0, near), (TURN, near), (TURN + PULL, far), (reset, far), (reset + 0.01, near)], SLIDE, "animateTransform", f' type="{kind}"')
    inner = f'<g clip-path="url(#a)">{inside.format(land + wall)}</g>{line}'
    return (
        whole + before
        + f'<g transform="translate({num(nx)} {num(ny)})">{camera("translate", f"{num(nx)} {num(ny)}", f"{num(fx)} {num(fy)}")}'
        + f'<g transform="scale({num(ns, 4)})">{camera("scale", num(ns, 4), num(fs, 4))}{inner}</g></g>'
    )


def stand_italy(cut, c, type_, moves):
    """each zone is written once and seen twice: all of it, and in green the part its clip lets through, from the bottom up"""
    _, turns, done, end = TIMES[1]
    cells = italy(cut)
    side = cells[0][2]
    shapes, green, words = "", "", ""
    for i, a in enumerate(ZONES["zones"]):
        mine = [q for q in cells if q[6] == i]
        part = [q[:2] for q in mine if q[4] == "out"]  # whole rows, and what is left of the last one
        shapes += f'<path id="c{i}" d="{dots(sorted(q[:2] for q in mine))}"/>'
        top, low = min(y for _, y in part), max(y for _, y in part)
        begin, half = turns + i * 0.09, side / 2 + 0.3
        full = begin + done - turns - 0.54
        rise = lambda y: animate("y", [(0, num((low + half) * FINE)), (begin, num((low + half) * FINE)), (full, num(y)), (end, num(y)), (end + 0.01, num((low + half) * FINE))], ".4 0 .3 1") if moves else ""
        last, rows = max(x for x, y in part if y == top), top + half
        green += f'<clipPath id="d{i}"><rect width="9999" height="999" y="{num(rows * FINE)}">{rise(rows * FINE)}</rect>'
        green += f'<rect width="{num((last + half) * FINE)}" height="{num(half * 2 * FINE)}" y="{num((top - half) * FINE)}">{rise((top - half) * FINE)}</rect></clipPath>'
        green += f'<use href="#c{i}" clip-path="url(#d{i})"/>'
        if not cut.tags:  # too small for names
            continue
        x, y, right = cut.tags[a["id"]]
        share = f"{round((1 - a['rmae']) * 100)}%"
        long = SANS.width(a["name"] + " ", cut.tag)
        x -= (long + TITLE.width(share, cut.tag, 0)) if right else 0
        tag = type_.set(SANS, a["name"], x, y, cut.tag, c["ink"]) + type_.set(TITLE, share, x + long, y, cut.tag, c["lit"], 0)
        words += f'<g opacity="0">{tag}{on(full - 0.2, end)}</g>' if moves else tag
    whole = "".join(f'<use href="#c{i}"/>' for i in range(7))
    turn = animate("stroke", [(0, c["wall"]), (turns, c["wall"]), (done, c["rest"]), (end, c["rest"]), (end + 0.01, c["wall"])]) if moves else ""
    return crowd(f'<defs>{shapes}</defs><g stroke-width="{num(side * FINE)}"><g stroke="{c["rest"]}">{turn}{whole}</g><g stroke="{c["out"]}">{green}</g></g>') + words


def stand_agentrial(cut, c, type_, moves):
    there, turns, done, end = TIMES[2]
    x, y, p = cut.runs
    side = p - cut.gap
    at = {q: [(px + side / 2, py + side / 2) for i, t in enumerate(RUNS) for j, r in enumerate(t) if r == q for px, py in [place(cut, i, j)]] for q in "01"}
    tested = squares(at["1"], side, c["out"]) + squares(at["0"], side, c["area"])
    out = tested
    if moves:
        # one run of every test, then the next
        what, start = ("height", y) if cut.narrow else ("width", x)
        steps = [(0, 0), *((turns + (done - turns) * j / 19, num((start + (j + 1) * p - 1) * FINE)) for j in range(20)), (end + 1, 0)]
        size = f'width="{cut.w * FINE}" height="0"' if cut.narrow else f'width="0" height="{cut.h * FINE}"'
        clip = f'<clipPath id="b1"><rect {size}>{animate(what, steps, "step")}</rect></clipPath>'
        out = clip + squares(at["0"] + at["1"], side, c["wait"]) + f'<g clip-path="url(#b1)">{tested}</g>'
    return crowd(out)


def stand_landfill(cut, c, type_, moves):
    _, turns, done, _ = TIMES[3]
    side = cut.scene[2] - cut.gap
    out = "".join(squares([(x + side / 2, y + side / 2) for x, y, h in ground(cut) if h == hot], side, c["area" if hot else "field"]) for hot in (False, True))
    x, y, w = heap(cut)
    return crowd(out + squares([(x + w / 2, y + w / 2)], w, c["out"], animate("stroke", [(0, c["area"]), (turns, c["area"]), (done, c["out"])]) if moves else ""))


def stand_patches(cut, c, type_, moves):
    there, _, _, end = TIMES[4]
    at = list(shelf(cut))
    out = crowd(squares([(x + w / 2, y + w / 2) for x, y, w in at], at[0][2], c["out"]))
    x0, y0, _, row = cut.shelf
    words = ""
    for i, r in enumerate(REPOS):  # over the row on a phone, before it on a wide screen
        x, y = (x0, y0 + i * row - 8) if cut.narrow else (x0 - 12 - TITLE.width(r, cut.tag + 3, 0), y0 + i * row + at[0][2] / 2 + 7)
        words += type_.set(TITLE, r, x, y, cut.tag + 3, c["ink"], 0)
    return out, words


def crowd(inner, unit=FINE):
    return f'<g transform="scale({num(1 / unit)})" stroke-linecap="square" fill="none">{inner}</g>'


STAND = {viterbo: stand_viterbo, italy: stand_italy, agentrial: stand_agentrial, landfill: stand_landfill, patches: stand_patches}


# ---- the film, and the calm one ------------------------------------------------------------------


def opening(cut, c, type_):
    """his name, on strips"""
    paper, words, _ = heading(cut.lines, 0, cut.size, cut.size * (0.93 if cut.narrow else 0.92), type_)
    return f'<path fill="{c["paper"]}" d="{paper}"/><g fill="{c["ink"]}">{words}</g>'


def film(cut, theme, groups):
    c, type_ = THEMES[theme], Type()
    last = len(SCRIPT) - 1
    marks = ""
    for crew, mine in itertools.groupby(groups, key=lambda g: g[0]):
        # the clock of a crew starts when it leaves the first figure: its places are then written once less
        mine, start = list(mine), leaves(0, crew)
        flights = [(leaves(s, crew) - start, leaves(s, crew) - start + FLIGHT) for s in range(len(SCRIPT))]
        run = dict(begin=start - LOOP)

        def travel(what, at):
            """a value that changes only while the crew flies"""
            stops = [q for s, (go, land) in enumerate(flights) for q in ((go, at[s]), (land, at[s + 1]))]
            return animate(what, stops, SNAP, **run)

        sides = [[num(size * COARSE - 0.5) for size, *_ in look] for _, look, _ in mine]
        paths = ""
        for (_, look, places), own in zip(mine, sides):
            colours = []
            for s, (go, land) in enumerate(flights):
                colours += [(go, c[look[s][2]]), (land, c[look[s + 1][1]])]
                if s < last:
                    colours.append((TIMES[s + 1][0] + 0.04 - start, c[look[s + 1][1]]))  # then it turns, unseen
            inner = travel("d", [flying(p) for p in places]) + animate("stroke", colours, **run)
            paths += f'<path>{inner}{travel("stroke-width", own) if own != sides[0] else ""}</path>'
        # a crew is seen from when the figure breaks up until the next one stands
        there = [(0, 1)]
        for s in range(1, last + 1):
            there += [(TIMES[s][0] + 0.04 - start, 0), (TIMES[s][3] - 0.04 - start, 1)]
        there.append((flights[-1][1], 0))
        marks += f'<g opacity="0">{animate("opacity", there, "step", **run)}{travel("stroke-width", sides[0])}{paths}</g>'
    marks = crowd(marks, COARSE)

    still = ""
    for i, scene in enumerate(SCENE):
        figure = STAND[scene](cut, c, type_, True)
        there, _, _, end = TIMES[i]
        if scene is viterbo:
            first = figure
        elif scene is patches:
            still += f'<g opacity="0">{figure[0]}{on(there, end)}</g><g opacity="0">{figure[1]}{on(there - 0.6, end)}</g>'
        else:
            still += f'<g opacity="0">{figure}{on(there, end)}</g>'

    begins = [TURN] + [TIMES[i][3] + 0.5 for i in range(last)]
    ends = [t[3] for t in TIMES]
    sheet = lambda d: f'<path fill="{c["paper"]}" d="{d}"/>'
    words = ""
    if cut.narrow:
        for i, scene in enumerate(SCENE):
            paper, title, y = heading(SCENES[scene][0], 0, cut.title, cut.lead, type_)
            beside = scene is agentrial  # the grid takes the height, so the key goes to the foot
            room = 190 if beside else cut.w
            more, text, _ = notes(cut, scene, cut.h - notes(cut, scene, 0, room, c, type_)[2] if beside else y + 5, room, c, type_)
            words += f'<g opacity="0">{sheet(paper + more)}<g fill="{c["ink"]}">{title}</g>{text}{on(begins[i], ends[i])}</g>'
    else:
        # the whole list stands, and the work on the screen is lit
        rows, papers, y = "", "", 0
        for i, scene in enumerate(SCENE):
            paper, title, y = heading([" ".join(SCENES[scene][0])], y, cut.title, cut.lead, type_)
            papers += paper
            lit = animate("fill", [(0, c["dim"]), (ends[i - 1] if i else 0, c["ink"]), (ends[i] if i < last else LOOP - 0.8, c["dim"])], "step")
            rows += f'<g fill="{c["dim"]}">{title}{lit}</g>'
        words += f'<g opacity="0">{sheet(papers)}{rows}{on(TURN, LOOP - 0.8)}</g>'
        for i, scene in enumerate(SCENE):
            low = notes(cut, scene, 0, 350, c, type_)[2]
            paper, text, _ = notes(cut, scene, cut.h - low, 350, c, type_)
            words += f'<g opacity="0">{sheet(paper)}{text}{on(begins[i], ends[i])}</g>'
    name = f'<g>{opening(cut, c, type_)}{animate("opacity", [(0, 1), (TURN, 0), (LOOP - 0.8, 1)], "step")}</g>'
    page = f'<path fill="{c["paper"]}" d="M0 0h{cut.w}v{cut.h}H0z"/>'
    return svg(cut.w, cut.h, page + type_.defs() + first + marks + still + words + name)


# the calm film: seconds a fade takes, seconds the name stands, seconds a work stands, when what came out of it begins to show
FADE, NAMED, STANDS, SHOWS = 0.7, 3.4, 5.4, 1.5


def fade(up, down, loop, long=FADE):
    """comes in slowly, stays and goes slowly. What is there when the loop begins comes back at its end"""
    if up is None:
        return animate("opacity", [(0, 1), (down, 1), (down + long, 0), (loop - long, 0), (loop, 1)], loop=loop)
    return animate("opacity", [(0, 0), (up, 0), (up + long, 1), (down, 1), (down + long, 0)], loop=loop)


def before_after(cut, scene, c, type_):
    """a figure as it was, and what came out of it. The second lies on the first"""
    if scene is viterbo:
        m, (x, y, s) = data("viterbo"), cut.far
        kept = "".join(f'<path stroke="{c[f"out{i + 1}"]}" d="{drawn(d)}"/>' for i, d in enumerate(m["kept"]))
        put = lambda inner: f'<g transform="translate({num(x)} {num(y)})scale({num(s, 4)})"><g transform="translate(0 .5)" fill="none">{inner}</g></g>'
        return put(f'<path stroke="{c["field"]}" d="{drawn(m["base"])}"/>'), put(kept)
    if scene is agentrial:
        x, y, p = cut.runs
        side = p - cut.gap
        every = [(px + side / 2, py + side / 2) for i in range(7) for j in range(20) for px, py in [place(cut, i, j)]]
        return crowd(squares(every, side, c["wait"])), stand_agentrial(cut, c, type_, False)
    if scene is landfill:
        side = cut.scene[2] - cut.gap
        cells = lambda hot, tone: squares([(x + side / 2, y + side / 2) for x, y, h in ground(cut) if h in hot], side, c[tone])
        return crowd(cells((False, True), "field")), stand_landfill(cut, c, type_, False)
    if scene is patches:
        squares_, names = stand_patches(cut, c, type_, False)
        return squares_ + names, ""
    cells = italy(cut)
    side = cells[0][2]
    return crowd(squares([q[:2] for q in cells], side, c["rest"])), stand_italy(cut, c, type_, False)


def calm(cut, theme):
    """for those who asked for less motion: the same works in the same order, and nothing but fades"""
    c, type_, last = THEMES[theme], Type(), len(SCENE) - 1
    starts = [0] + [NAMED + STANDS * i for i in range(1, last + 2)]
    loop, half = starts[-1] + FADE, FADE / 2
    figures = words = ""
    for i, scene in enumerate(SCENE):
        was, came = before_after(cut, scene, c, type_)
        up, down = starts[i], starts[i + 1]
        stay = fade(up if i else None, down, loop)
        if came:
            shows = up + (0.6 if not i else SHOWS)
            came = f'<g opacity="0">{came}{animate("opacity", [(0, 0), (shows, 0), (shows + 1.2, 1), (down + FADE, 1), (down + FADE + 0.02, 0)], loop=loop)}</g>'
        figures += f'<g opacity="{0 if i else 1}">{was}{came}{stay}</g>'
    # words that leave are gone before the next ones come, so two texts are never read together
    says = lambda i: ((NAMED if not i else starts[i] + half), starts[i + 1] - half)
    sheet = lambda d: f'<path fill="{c["paper"]}" d="{d}"/>'
    if cut.narrow:
        for i, scene in enumerate(SCENE):
            paper, title, y = heading(SCENES[scene][0], 0, cut.title, cut.lead, type_)
            beside = scene is agentrial
            room = 190 if beside else cut.w
            more, text, _ = notes(cut, scene, cut.h - notes(cut, scene, 0, room, c, type_)[2] if beside else y + 5, room, c, type_)
            words += f'<g opacity="0">{sheet(paper + more)}<g fill="{c["ink"]}">{title}</g>{text}{fade(*says(i), loop, half)}</g>'
    else:
        rows, papers, y = "", "", 0
        for i, scene in enumerate(SCENE):
            paper, title, y = heading([" ".join(SCENES[scene][0])], y, cut.title, cut.lead, type_)
            papers += paper
            a, b = starts[i], starts[i + 1]
            tones = [(0, "ink"), (b, "ink"), (b + FADE, "dim"), (loop - 0.02, "dim"), (loop, "ink")] if not i else [(0, "dim"), (a, "dim"), (a + FADE, "ink"), (b, "ink"), (b + FADE, "dim")]
            lit = [(at, c[tone]) for at, tone in tones]
            rows += f'<g fill="{c["dim"]}">{title}{animate("fill", lit, loop=loop)}</g>'
        words += f'<g opacity="0">{sheet(papers)}{rows}{fade(NAMED, starts[-1] - half, loop, half)}</g>'
        for i, scene in enumerate(SCENE):
            low = notes(cut, scene, 0, 350, c, type_)[2]
            paper, text, _ = notes(cut, scene, cut.h - low, 350, c, type_)
            words += f'<g opacity="0">{sheet(paper)}{text}{fade(*says(i), loop, half)}</g>'
    name = f'<g>{opening(cut, c, type_)}{fade(None, NAMED - half, loop, half)}</g>'
    page = f'<path fill="{c["paper"]}" d="M0 0h{cut.w}v{cut.h}H0z"/>'
    return svg(cut.w, cut.h, page + type_.defs() + figures + words + name)


ALT = (
    "Alessandro Potenza, Forward Deployed AI Engineer, BCG X, Milan. A film in which the same squares become one work after the other. "
    f"The province of Viterbo, read from west to east: in green the land of the {LEFT:,} parcels, of {READ:,}, that the law leaves open to a solar plant. "
    "The seven zones of the Italian power market, and the share of last week's error that the model removes one hour ahead, the easiest test: "
    + ", ".join(f"{z['name']} {round((1 - z['rmae']) * 100)} percent" for z in ZONES["zones"])
    + f". Seven tests of an AI agent, 20 runs each: {sum(FAILED)} runs fail, {FAILED[-1]} of them in one test. "
    "A cell of 38 metres, the area a model points at in a satellite image, and in it a typical heap of waste, 7.5 metres wide. "
    "And 21 patches landed, 7 each in LLVM, Triton and PyTorch."
)
# GitHub gives the README 580 px or more from a window of 1012, and again below 768, where the column of his photo goes on top
WIDE_AT = ("(min-width: 1012px)", "(min-width: 680px) and (max-width: 767px)")


AIR = 360, 10  # an empty drawing. GitHub gives no margin to a picture that floats, and drops vspace: on a phone this keeps the words off it


def picture(link, alt, sources, last, floats=False):
    """GitHub breaks a <picture> that stands on lines of its own, so the lines break inside the tags. The first <source> that matches wins, and its width too"""
    lines = "".join(
        "<source" + (f' media="{" and ".join(asks)}"' if asks else "") + (' type="image/avif"' if name.endswith("avif") else "") + "".join(f' width="{w}"' for w in width) + f' srcset="profile/{name}"\n>'
        for asks, name, *width in sources
    )
    side = ' align="right"' if floats else ""
    under = f'<picture\n><source media="{WIDE_AT[0]}" width="1" srcset="profile/air.svg"\n><img src="profile/air.svg" width="100%"{side} alt=""></picture>' if floats else ""
    return f'<p><a href="{link}"><picture\n>{lines}<img src="profile/{last}" width="100%"{side} alt="{html.escape(alt)}"></picture>{under}</a></p>'


# ---- the clip of SplatSLAM ----------------------------------------------------------------------
# 82 frames of the clip of the thesis, from the sofa to the piano: the sharpest, and the last lines of each are cut off because they
# hold the axes of the viewer. The camera goes and comes back, so the end meets the start, and it slows down at both ends by
# showing a frame for longer: a frame made between two would not come from the map.
FROM, TO, OPENS, RATE, SLOW = 187, 268, 202, 20, [5, 4, 3, 3, 2, 2, 2]
ROOM = 1000, 540
VIEWS, HOLD, MELT = (OPENS, 187, 222, 245, 268), 54, 16  # frames of the clip, and for how many frames each stands and fades


def clip(video):
    """room.avif, its first frame and its calm version, from the clip of 1518 by 858 pixels. Needs ffmpeg"""
    (w, h), n = ROOM, TO - FROM + 1
    cut = f"trim=start_frame={FROM}:end_frame={TO + 1},setpts=PTS-STARTPTS,crop=1500:810:9:20,scale={w}:{h}:flags=lanczos"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", cut, "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE, check=True).stdout
    size = w * h * 3
    assert len(raw) == n * size
    there = [i for i in range(n) for _ in range((SLOW + [1] * n)[min(i, n - 1 - i)])]
    start = there.index(OPENS - FROM)  # it opens on the frame that is also the still
    turn = (there + there[::-1])[start:] + there[:start]
    frames = [raw[i * size : (i + 1) * size] for i in turn]
    source = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(RATE), "-i", "-"]
    subprocess.run([*source, "-c:v", "libsvtav1", "-preset", "3", "-crf", "42", "-g", "600", "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0", "-loop", "0", "-f", "avif", str(OUT / "room.avif")], input=b"".join(frames), check=True)
    subprocess.run([*source, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", str(OUT / "room.webp")], input=frames[0], check=True)
    # for less motion: five places of the same path, one fading into the next
    views = [np.frombuffer(raw, np.uint8, size, (at - FROM) * size) for at in VIEWS]
    slow = b"".join(
        (a if k < HOLD else a + (b.astype(float) - a) * (k - HOLD + 1) / (MELT + 1)).astype(np.uint8).tobytes()
        for a, b in zip(views, views[1:] + views[:1]) for k in range(HOLD + MELT)
    )
    subprocess.run([*source, "-c:v", "libsvtav1", "-preset", "3", "-crf", "38", "-g", "600", "-pix_fmt", "yuv420p10le", "-svtav1-params", "tune=0", "-loop", "0", "-f", "avif", str(OUT / "room-calm.avif")], input=slow, check=True)
    print(f"room: {len(turn)} frames, {len(turn) / RATE:.1f} s,", ", ".join(f"{f.name} {f.stat().st_size:,}" for f in sorted(OUT.glob("room*"))))


ROOMS = "A living room rebuilt from video as a cloud of 3D Gaussians. The camera crosses it from the sofa to the piano and back."


def readme():
    """words.md, with the film and the clip where it names them"""
    less = "(prefers-reduced-motion: reduce)"
    film_ = [
        ([less] * (kind == "calm") + [size] * bool(size) + [f"(prefers-color-scheme: {theme})"], f"{kind}-{'wide' if size else 'phone'}-{theme}.svg")
        for kind in ("calm", "film") for size in (*WIDE_AT, "") for theme in ("dark", "light")
    ]
    text = (HERE / "words.md").read_text()
    text = text.replace("{{film}}", picture(f"{SITE}/", ALT, film_, "film-phone.svg"))
    # half of the column where that is wide, with the words at its left: there 1000 pixels are enough for a screen of two pixels per point
    half = lambda asks, name: ([WIDE_AT[0], *asks], name, "50%")
    room_ = [half([less], "room-calm.avif"), ([less], "room-calm.avif", "100%"), half([], "room.avif"), ([], "room.avif", "100%"), half([], "room.webp")]
    text = text.replace("{{room}}", picture(f"{SITE}/projects/slam-gaussian-splatting/", ROOMS, room_, "room.webp", floats=True))
    assert "{{" not in text and not re.search(r"[^\x00-\xff]|\u2014", text)
    (REPO / "README.md").write_text(text)


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(w)} {num(h)}" width="{num(w)}" height="{num(h)}">{body}</svg>\n'


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    if len(sys.argv) > 1:
        clip(sys.argv[1])
    for old in OUT.glob("*.svg"):
        old.unlink()
    print(f"loop {LOOP:.1f} s:", ", ".join(f"{s.__name__} {t[2]:.1f} to {t[3]:.1f}" for s, t in zip(SCENE, TIMES)))
    for cut in (Cut(True), Cut(False)):
        stops = [scene(cut) for scene in SCENE] + [[(*q[:4], "wall", q[5]) for q in viterbo(cut, near=True)]]
        assert all(len(s) == N for s in stops), [len(s) for s in stops]
        groups = crews(stops)
        for theme in THEMES:
            (OUT / f"film-{cut.name}-{theme}.svg").write_text(film(cut, theme, groups))
            (OUT / f"calm-{cut.name}-{theme}.svg").write_text(calm(cut, theme))
    # for a reader that ignores <source>: the light one, with a margin, because the page behind it may be dark
    plain, m, (w, h) = (OUT / "film-phone-light.svg").read_text(), 14, (Cut(True).w, Cut(True).h)
    size, page = f'viewBox="0 0 {w} {h}" width="{w}" height="{h}"', f'd="M0 0h{w}v{h}H0z"'
    assert plain.count(size) == 1 and page in plain
    plain = plain.replace(size, f'viewBox="-{m} -{m} {w + 2 * m} {h + 2 * m}" width="{w + 2 * m}" height="{h + 2 * m}"')
    (OUT / "film-phone.svg").write_text(plain.replace(page, f'd="M-{m}-{m}h{w + 2 * m}v{h + 2 * m}h-{w + 2 * m}z"', 1))
    (OUT / "air.svg").write_text(svg(*AIR, ""))
    for f in sorted(OUT.glob("*.svg")):
        print(f"{f.name:24} {f.stat().st_size:7,} bytes")
        assert f.stat().st_size < 250_000, f.name
    readme()

#!/usr/bin/env python3
"""Draw the wall of tiles of the GitHub profile README, and write the README that hangs it.

Run:    python3 scripts/profile/build.py
Needs:  pip install fonttools brotli pillow

Every tile is one SVG with its own ground, so tiles can touch. A tile is drawn four times: for the
phone and for the desktop, light and dark, and once more without motion if it moves. PHONE and
DESKTOP are the two walls: the same tiles in the same order, cut into rows whose widths add up to
the full width. <source> carries a width of its own, and that is how one README hangs both.
"""
import html, io, json, pathlib, re

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[1]
OUT = REPO / "profile"
SITE = "https://alepot55.github.io/alepot55"

# k black, w white, f grey, g green: the four grounds of the wall. on_x is the ink on ground x.
THEMES = {
    "light": dict(k="#000000", w="#ffffff", f="#e6e6e6", g="#00854a",
                  on_k="#ffffff", on_w="#000000", on_f="#000000", on_g="#ffffff",
                  soft="#7fc2a4", dim="#a3a3a3", low="#c9c9c9", rule="#ffffff",
                  land=("#8fc9a8", "#4da678", "#00854a", "#004d29")),
    "dark": dict(k="#010409", w="#161b22", f="#262c36", g="#1f9d61",
                 on_k="#f0f6fc", on_w="#f0f6fc", on_f="#f0f6fc", on_g="#010409",
                 soft="#1a5c3d", dim="#7d8590", low="#3d444d", rule="#0d1117",
                 land=("#1d5f40", "#26804f", "#2ea56a", "#86dcae")),
}


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


# ---- type ---------------------------------------------------------------------------------------


def num(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


class Face:
    """One static cut of the typeface of the site, set as outlines."""

    def __init__(self, **axes):
        self.font = font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm

    def width(self, s, size):
        return sum(self.glyphs[self.cmap[ord(c)]].width for c in s) * size / self.upm

    def bearing(self, c, size):
        pen = BoundsPen(self.glyphs)
        self.glyphs[self.cmap[ord(c)]].draw(pen)
        return pen.bounds[0] * size / self.upm

    def path(self, s, x, y, size):
        pen, k = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip(".")), size / self.upm
        for c in s:
            glyph = self.glyphs[self.cmap[ord(c)]]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += glyph.width * k
        return pen.getCommands()


BOLD, SANS = Face(wght=600, wdth=88), Face(wght=500, wdth=88)
SMALLEST = {True: 16, False: 18}  # in drawing units: 12 CSS px in the narrowest column of each wall


class Tile:
    """A canvas of w by h with a ground, and the helpers the tiles share."""

    def __init__(self, name, w, h, narrow, theme):
        self.name, self.w, self.h, self.narrow, self.c = name, w, h, narrow, THEMES[theme]
        self.m = 14 if narrow else 20
        self.body, self.css = [], []

    def add(self, s):
        self.body.append(s)

    def ground(self, key):
        self.rect(-9, -9, self.w + 18, self.h + 18, self.c[key])  # past the edge: no seam between tiles

    def rect(self, x, y, w, h, fill, extra=""):
        self.add(f'<path fill="{fill}"{extra} d="M{num(x)} {num(y)}h{num(w)}v{num(h)}h{num(-w)}z"/>')

    def text(self, s, x, y, size, fill, face=SANS, extra=""):
        assert size >= SMALLEST[self.narrow], (self.name, s, size)
        width = face.width(s, size)
        x -= face.bearing(s[0], size)  # the ink of the first letter starts at x
        assert -9 <= x and x + width <= self.w + 1, (self.name, self.narrow, s, x, width)
        self.add(f'<path fill="{fill}"{extra} d="{face.path(s, x, y, size)}"/>')
        return x + width

    def head(self, title, size, fill, facts=(), small=None, x=None):
        """the name in the top left corner, its capitals one margin from both edges, and the facts under it"""
        x, small = self.m if x is None else x, small or SMALLEST[self.narrow]
        y = self.m + 0.686 * size
        self.text(title, x, y, size, fill, BOLD)
        for i, fact in enumerate(facts):
            y += small * (1.42 if i == 0 else 1.24) + (size * 0.06 if i == 0 else 0)
            self.text(fact, x, y, small, fill)
        return y

    def svg(self, still=False):
        css = "" if still or not self.css else f'<style>{"".join(self.css)}</style>'
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(self.w)} {num(self.h)}" '
                f'width="{num(self.w)}" height="{num(self.h)}">{css}{"".join(self.body)}</svg>\n')


# ---- him, and the 21 patches --------------------------------------------------------------------

LANDED = sorted((p for p in data("upstream") if p["state"] == "landed"), key=lambda p: (p["to"], p["from"], p["n"]))
assert [sum(p["repo"] == r for p in LANDED) for r in ("LLVM", "Triton", "PyTorch")] == [7, 7, 7]


def hero(t):
    """one square per patch, seven to a row, falling into place in the order they landed"""
    c, w, h = t.c, t.w, t.h
    t.ground("k")
    n = len(LANDED)
    if t.narrow:
        x0, side = 0, w / 7
        size = (w - 2 * t.m + 5) / BOLD.width("Alessandro", 1)
        y = t.m + 2 + 0.686 * size
        words = [("Alessandro", t.m, y, size, BOLD), ("Potenza", t.m, y + size * 0.9, size, BOLD),
                 ("Forward Deployed AI Engineer", t.m, y + size * 0.9 + 35, 21, SANS), ("BCG X, Milan", t.m, y + size * 0.9 + 61, 21, SANS)]
        big, cx, cy = 28, t.m, h - 3 * side - 47
        after = 29
    else:
        x0, side = w - 7 * 64, 64
        size = (w - 2 * t.m + 8) / BOLD.width("Alessandro Potenza", 1)
        words = [("Alessandro Potenza", t.m, t.m + 0.686 * size, size, BOLD),
                 ("Forward Deployed AI Engineer", t.m, t.m + 0.686 * size + 46, 25, SANS), ("BCG X, Milan", t.m, t.m + 0.686 * size + 77, 25, SANS)]
        big, cx, cy = 28, t.m, h - t.m - 2 * 29 - 1
        after = 29

    # stand, leave together, land one every 0.42 seconds, then stand for the rest of the loop
    loop, leave, start, step, fall = 26, 2.4, 3.2, 0.42, 0.84
    pc = lambda seconds: num(seconds / loop * 100) + "%"
    t.css.append(f".s{{animation-duration:{loop}s;animation-iteration-count:infinite}}")
    for i in range(n):
        x, y = x0 + i % 7 * side, h - (i // 7 + 1) * side
        lands, above = start + (i + 1) * step, f"transform:translateY(-{num(y + side + 9)}px)"
        t.css.append(f"#s{i}{{animation-name:s{i}}}@keyframes s{i}{{0%,{pc(leave)}{{transform:none;visibility:visible;animation-timing-function:ease-in}}"
                     f"{pc(start - 0.1)}{{transform:translateY({num(3 * side + 9)}px);visibility:visible;animation-timing-function:step-end}}{pc(start - 0.09)}{{visibility:hidden;{above}}}"
                     f"{pc(max(start - 0.08, lands - fall))}{{visibility:visible;{above};animation-timing-function:cubic-bezier(.5,0,.9,.6)}}{pc(lands)},100%{{transform:none;visibility:visible}}}}")
        left = x + 2.5 if i % 7 or not t.narrow else -9
        right = x + side if i % 7 < 6 else w + 9
        t.rect(left, y + 2.5, right - left, side - 2.5 + (9 if i < 7 else 0), c["g"], f' id="s{i}" class="s"')
    for word, x, y, size, face in words:
        t.text(word, x, y, size, c["on_k"], face)

    t.text(f"{n} patches landed in", cx, cy, big, c["on_k"], BOLD)
    t.text("LLVM, Triton and PyTorch", cx, cy + after, big, c["on_k"], BOLD)


def plinth(label):
    """the squares stand on the three doors"""

    def draw(t):
        t.ground("k")
        size = 20 if t.narrow else 24
        t.text(label, t.m, t.h / 2 + 0.343 * size, size, t.c["on_k"], BOLD)

    return draw


# ---- the paper: one automaton in three languages, at the speed it ran ---------------------------

# abstraction-regret/paper/data/sweep_techniques.csv: technique multistream, 32 states, 2,048
# strings of 256 bytes, RTX 4070, median of 9 runs, in milliseconds
RACE = [("Warp", 7.34894), ("CUDA", 8.18355), ("Triton", 56.31898)]


def paper(t):
    c, w, h = t.c, t.w, t.h
    t.ground("w")
    if t.narrow:
        t.head("Automata on the GPU", 34, c["on_w"], ["My paper at IEEE HPEC 2026, sole author"], 18)
        bar, gap, size = 36, 3, 19
    else:
        t.head("Automata on the GPU", 40, c["on_w"], ["My paper at IEEE HPEC 2026, sole author"], 22)
        bar, gap, size = 46, 4, 22
    slowest = RACE[-1][1]
    # one hundredth of the real speed: Triton's 56.3 ms take 5.6 s
    # It waits for the squares above to land, so that one thing moves at a time on the first screen
    loop, leave, start = 26, 13, 14
    t.css.append(f".b,.l{{transform-origin:0 0;animation-duration:{loop}s;animation-iteration-count:infinite}}.l{{animation-timing-function:step-end}}")
    pc = lambda seconds: num(seconds / loop * 100) + "%"
    for i, (name, ms) in enumerate(RACE):
        y = h - (len(RACE) - i) * bar - (len(RACE) - 1 - i) * gap
        end = ms / slowest * w
        done = start + ms / 10
        t.css.append(f"#b{i}{{animation-name:b{i}}}@keyframes b{i}{{0%,{pc(leave)}{{transform:none;animation-timing-function:ease-in}}{pc(leave + 0.5)},{pc(start)}{{transform:scaleX(0);animation-timing-function:linear}}{pc(done)},100%{{transform:none}}}}"
                     f"#l{i}{{animation-name:l{i}}}@keyframes l{i}{{0%{{opacity:1}}{pc(leave)}{{opacity:0}}{pc(done)}{{opacity:1}}}}")
        t.rect(0, y, end + (9 if i == 2 else 0), bar + (9 if i == 2 else 0), c["on_w"], f' id="b{i}" class="b"')
        base = y + bar / 2 + 0.343 * size
        if i == 2:
            x = t.text(name, t.m, base, size, c["w"], BOLD, extra=' id="t"')
            t.text(f"{ms:.1f} milliseconds", x + 7, base, size, c["w"], extra=f' id="l{i}" class="l"')
        else:
            x = t.text(name, end + 9, base, size, c["on_w"], BOLD)
            t.text(f"{ms:.1f}", x + 7, base, size, c["on_w"], extra=f' id="l{i}" class="l"')


# ---- the room -----------------------------------------------------------------------------------


def pil(face, size):
    buf = io.BytesIO()
    face.font.flavor = None
    face.font.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, round(size))


def room(w, h, narrow, path):
    """a photograph, so a WebP, the same in light and dark. GitHub's rules for an SVG may stop a picture inside it"""
    k = 1080 / w
    im = Image.open(HERE / "source/room.jpg").convert("RGB")  # one frame of the clip, at the size of the clip
    wide = min(im.width - 330, (im.height - 95) * w / h)  # from the right edge: the floor is under the name
    im = im.crop((round(im.width - wide), round(im.height - wide * h / w), im.width, im.height)).resize((1080, round(h * k)), Image.LANCZOS)
    m, size, small = (14, 42, 18) if narrow else (20, 42, 22)
    pen = ImageDraw.Draw(im)
    y = h - m  # the small line stays above the light edge of the carpet
    for word, face, at, up in (("SplatSLAM", BOLD, size, 0), ("A room rebuilt from video", SANS, small, 0.686 * size + 10)):
        pen.text((k * (m - face.bearing(word[0], at)), k * (y - up)), word, font=pil(face, at * k), fill="#ffffff", anchor="ls")
    im.save(path, "WEBP", quality=74, method=6)


# ---- 14,235 launches ----------------------------------------------------------------------------


def ttsem(t):
    c, w, h = t.c, t.w, t.h
    counts = [(12548, c["g"]), (1484, c["soft"]), (173, c["on_w"]), (30, c["dim"])]
    rows, cols = 73, 195  # 14,235 exactly
    assert sum(n for n, _ in counts) == rows * cols
    t.ground("g")
    t.add(f'<g transform="scale({w / cols:.5f} {h / rows:.5f})">')
    done = 0
    for n, fill in counts:
        a, b, d = done, done + n, ""
        done = b
        while a < b:  # column by column: whole columns as one block
            col, r = divmod(a, rows)
            if r == 0 and b - a >= rows:
                full = (b - a) // rows
                d += f"M{col} 0h{full}v{rows}h-{full}z"
                a += full * rows
            else:
                run = min(rows - r, b - a)
                d += f"M{col} {r}h1v{run}h-1z"
                a += run
        t.add(f'<path fill="{fill}" d="{d}"/>')
    mesh = "".join(f"M0 {r}H{cols}" for r in range(1, rows)) + "".join(f"M{k} 0V{rows}" for k in range(1, cols))
    t.add(f'<path stroke="{c["k"]}" stroke-width=".22" stroke-opacity=".28" d="{mesh}"/></g>')
    small = 17 if t.narrow else 22
    size = (12548 / 14235 * w - t.m - 8) / BOLD.width("ttsem", 1)
    t.text("14,235 GPU launches checked, 173 differ", t.m, t.m + 0.72 * small, small, c["on_g"])
    t.text("ttsem", t.m, h - t.m, size, c["on_g"], BOLD)


# ---- client work --------------------------------------------------------------------------------


def bcg(t):
    """four systems, and the one that six brands use"""
    c, w, h = t.c, t.w, t.h
    t.ground("f")
    if t.narrow:
        t.head("BCG X", 34, c["on_f"], ["4 AI systems, one used", "by 6 global luxury", "fashion brands"], 16)
    else:
        t.head("BCG X", 40, c["on_f"], ["4 AI systems, one used by", "6 global luxury fashion brands"], 18)
    s = w / 4
    y = h - s
    for i in range(3):
        t.rect(i * s - (9 if i == 0 else 0), y, s + (9 if i == 0 else 0) - 2, s + 9, c["on_f"])
    for i in range(6):
        a, b = i % 2, i // 2
        t.rect(3 * s + a * s / 2, y + b * s / 3, s / 2 - (1 if a == 0 else -9), s / 3 - (1 if b < 2 else -9), c["g"])


# ---- master's thesis ----------------------------------------------------------------------------


def landfills(t):
    """to scale: a cell of 38.4 m of the coarse map, and a typical heap of 7.5 m"""
    c, w, h = t.c, t.w, t.h
    t.ground("w")
    cell = 112 if t.narrow else 140
    k = cell / 38.4
    x, y, small = w - cell, h - cell, 16 if t.narrow else 20
    t.rect(x, y, cell + 9, cell + 9, c["on_w"])
    heap = 7.5 * k
    hx, hy = x + (12 if t.narrow else 16), y + (14 if t.narrow else 18)
    t.rect(hx, hy, heap, heap, c["g"])
    t.text("7.5 m heap", hx, hy + heap + small * 1.1, small, c["w"])
    t.text("38 m cell", hx, h - t.m, small, c["w"])
    t.head("Landfills", 34 if t.narrow else 40, c["on_w"], ["Master's thesis"], 16 if t.narrow else 20)


# ---- the map ------------------------------------------------------------------------------------


def pvsite(t):
    c, w, h = t.c, t.w, t.h
    t.ground("f")
    m = data("viterbo")
    pad = 12
    k = (h - 2 * pad) / m["h"]
    kept = "".join(f'<path fill="{fill}" d="{d}"/>' for fill, d in zip(c["land"], m["kept"]))
    t.add(f'<g transform="translate({num(w - m["w"] * k - pad / 2)} {pad}) scale({k:.4f})"><path fill="{c["low"]}" d="{m["base"]}"/>{kept}</g>')
    if t.narrow:
        t.head("pvsite", 44, c["on_f"])
        for i, s in enumerate(["Where a solar", "plant may go:", "45,728 of", "677,534 parcels"]):
            t.text(s, t.m, h - t.m - (3 - i) * 21, 17, c["on_f"])
    else:
        t.head("pvsite", 72, c["on_f"])
        for i, s in enumerate(["Where a solar plant", "may go: 45,728 of", "677,534 parcels"]):
            t.text(s, t.m, h - t.m - (2 - i) * 27, 22, c["on_f"])


# ---- 256 branches, one prompt -------------------------------------------------------------------


def branches(t):
    """the cache to scale: 256 rows of 2,048 shared tokens and 64 of their own"""
    c, w, h = t.c, t.w, t.h
    t.ground("g")
    own = w * 64 / 2112
    t.rect(-9, -9, w + 18, 9 + h / 256, c["on_w"])
    t.rect(w - own, 0, own + 9, h + 9, c["on_w"])
    saved = round(100 - 100 * (2048 + 256 * 64) / (256 * 2112))
    size, small = (21, 16) if t.narrow else (40, 20)
    y = h - t.m
    facts = ["256 branches, one prompt:", f"{saved} percent less cache"] if not t.narrow else ["256 branches share", f"a prompt, {saved} percent", "less cache"]
    for i, s in enumerate(reversed(facts)):
        t.text(s, t.m, y - i * small * 1.24, small, c["on_g"])
    t.head("Flash-Reasoning", size, c["on_g"])


# ---- seven price zones --------------------------------------------------------------------------


def italy(part):
    """each zone is its own gauge: green is the share of error the model removes, one hour ahead"""

    def draw(t):
        c, z = t.c, data("zones")
        first, tall = 148, 302
        x0, y0, x1, y1 = z["box"]
        t.ground("w")
        t.add(f'<g transform="translate(0 {-first * part})">')
        small = 16 if t.narrow else 20
        low = t.head("Energy Forecast", 22 if t.narrow else 34, c["on_w"], ["Power prices in 7 zones"], small)
        room = tall - t.m - low - 14
        k = min((t.w - 2 * t.m) / (x1 - x0), room / (y1 - y0))
        dx, dy = t.w - t.m - (x1 - x0) * k, tall - t.m - (y1 - y0) * k
        t.add(f'<g transform="translate({num(dx)} {num(dy)}) scale({k:.4f}) translate({-x0} {-y0})">')
        for i, a in enumerate(z["zones"]):
            l, _, r, bottom = a["box"]
            t.add(f'<clipPath id="z{i}"><path d="M{l - 2} {a["level"]}H{r + 2}V{bottom + 2}H{l - 2}z"/></clipPath>')
            d = re.sub(r"[\d.]+", lambda m: str(round(float(m[0]))), a["d"])  # a unit is a fifth of a pixel here
            t.add(f'<defs><path id="p{i}" stroke="{c["w"]}" stroke-width="{num(1 / k)}" d="{d}"/></defs><use href="#p{i}" fill="{c["low"]}"/><use href="#p{i}" fill="{c["g"]}" clip-path="url(#z{i})"/>')
        t.add("</g></g>")

    return draw


# ---- 140 runs -----------------------------------------------------------------------------------


def agentrial(t):
    c, w, h = t.c, t.w, t.h
    cases = data("trials")["cases"]
    t.ground("k")
    ch = 12 if t.narrow else 9
    cw = w / 20
    y0 = h - ch * len(cases)
    d = ""
    fails = 0
    for r, case in enumerate(cases):
        for i, p in enumerate(case["passed"]):
            fails += p == "0"
            if p == "1":
                d += f"M{num(i * cw)} {num(y0 + r * ch)}h{num(cw - 1)}v{ch - 1}h-{num(cw - 1)}z"
    t.add(f'<path fill="{c["g"]}" d="{d}"/>')
    t.head("agentrial", 28 if t.narrow else 40, c["on_k"], ["7 tests, 20 runs each"] if t.narrow else [f"7 tests of an AI agent, 20 runs each, {fails} failed"], 16 if t.narrow else 20)


# ---- two market makers --------------------------------------------------------------------------


def atlas(t):
    c, w, h = t.c, t.w, t.h
    run = data("atlas")
    t.ground("k")
    top, bottom = 16, 10
    y = lambda v: top + (10 - v) / 63 * (h - top - bottom)

    def line(pairs):
        d = ""
        for i, (step, v) in enumerate(pairs):
            x = f"{step / run['steps'] * w:.1f}"
            d += f"H{x}V{y(v):.1f}" if i else f"M-2 {y(v):.1f}"
        return d + f"H{w + 9}"

    # the run draws itself in 11 seconds, from the first step to the last
    t.css.append("#d{transform-origin:0 0;animation:d 24s linear infinite}@keyframes d{0%,9%{transform:none}9.01%,11%{transform:scaleX(0)}57%,100%{transform:none}}")
    t.add(f'<clipPath id="c"><path id="d" d="M0 0H{w + 9}V{h}H0z"/></clipPath><g fill="none" clip-path="url(#c)">'
          f'<path stroke="{c["dim"]}" stroke-width="1.2" d="{line(run["ppo"])}"/><path stroke="{c["on_k"]}" stroke-width="2.4" d="{line(run["as_"])}"/></g>')
    # in the hole between the fall of one line and the fall of the other
    x, size, small = 207 if t.narrow else 201, 34, SMALLEST[t.narrow]
    t.text("Two market makers", x, y(-44), small, c["on_k"])
    t.text("atlas-mm", x, y(-44) - small * 1.35, size, c["on_k"], BOLD)


# ---- three small ones ---------------------------------------------------------------------------


def strip(t, title, ground, ink):
    """the name over a square figure; returns the top of the figure"""
    t.ground(ground)
    size = 16 if t.narrow else 18
    top = t.h - t.w
    t.text(title, 10 if t.narrow else 14, top / 2 + 0.343 * size, size, ink, BOLD)
    return top


def rounding(t):
    c, w = t.c, t.w
    top = strip(t, "Verify-CBL", "f", t.c["on_f"])
    cw, ch = w / 6, w / 7
    for i in range(42):
        t.rect(i % 6 * cw, top + i // 6 * ch, cw - 1, ch - 1, c["g"] if i < 19 else c["dim"])


def genres(t):
    c, w = t.c, t.w
    g = data("genres")
    top = strip(t, "Music genres", "w", t.c["on_w"])
    s = w / 10
    for r, row in enumerate(g["rows"]):
        for k, n in enumerate(row):
            fill, a = (c["g"], n / 200) if r == k else (c["on_w"], 0.07 + min(1, n / 30) * 0.93)
            t.rect(k * s, top + r * s, s + (9 if k == 9 else 0), s + (9 if r == 9 else 0), fill, f' fill-opacity="{num(a)}"')


def chess(t):
    """fool's mate, files e to h and ranks 1 to 4: the shortest game the board can end"""
    c, w = t.c, t.w
    top = strip(t, "Chessboard.js", "f", t.c["on_f"])
    s = w / 4
    t.rect(0, top, w + 9, w + 9, "#f4f4f4")
    for i in range(16):
        x, y = i % 4, i // 4
        if (x + y) % 2 == 1:
            t.rect(x * s, top + y * s, s, s, "#b9b9b9")
    t.rect(3 * s, top, s + 9, s, t.c["g"])
    board = {(3, 0): "qb", (2, 0): "pw", (1, 1): "pw", (0, 2): "pw", (3, 2): "pw", (0, 3): "kw", (1, 3): "bw", (2, 3): "nw", (3, 3): "rw"}
    for (x, y), piece in board.items():
        inner = (REPO / f"public/pieces/{piece}.svg").read_text()
        inner = inner[inner.index(">") + 1 : inner.rindex("</svg>")]
        t.add(f'<g transform="translate({num(x * s)} {num(top + y * s)}) scale({num(s / 45)})">{inner}</g>')


# ---- the wall -----------------------------------------------------------------------------------

GH = "https://github.com/alepot55"
# id: (draw, link, alt)
TILES = {
    "hero": (hero, f"{SITE}/projects/upstream-compilers/", "Alessandro Potenza, Forward Deployed AI Engineer, BCG X, Milan. 21 patches landed, one green square each: 7 in LLVM, 7 in Triton, 7 in PyTorch."),
    "portfolio": (plinth("Portfolio"), f"{SITE}/", "Portfolio"),
    "linkedin": (plinth("LinkedIn"), "https://linkedin.com/in/alepot55", "LinkedIn"),
    "email": (plinth("Email"), "mailto:ap.alessandro.potenza@gmail.com", "Email"),
    "paper": (paper, f"{SITE}/projects/gpufsm/", "Automata on the GPU, my paper at IEEE HPEC 2026, sole author. The same automaton on an RTX 4070 takes 7.3 milliseconds in Warp, 8.2 in CUDA and 56.3 in Triton."),
    "room": (room, f"{SITE}/projects/slam-gaussian-splatting/", "SplatSLAM: a living room rebuilt from ordinary video as 3D Gaussians."),
    "ttsem": (ttsem, f"{SITE}/projects/ttsem/", "ttsem: 14,235 kernel launches checked against a GPU, one cell each. 173 differ."),
    "bcg": (bcg, f"{SITE}/experience/bcg-x/", "BCG X: 4 AI systems for clients, one of them used by 6 global luxury fashion brands."),
    "landfills": (landfills, f"{SITE}/projects/perivallon-thesis/", "Landfills, my master's thesis. To scale: a heap of waste of 7.5 metres in a cell of 38 metres."),
    "pvsite": (pvsite, f"{SITE}/projects/pvsite/", "pvsite: a map of the province of Viterbo. In green, where a solar plant may go: 45,728 of 677,534 parcels."),
    "branches": (branches, f"{SITE}/projects/flash-reasoning/", "Flash-Reasoning: 256 branches share one prompt. Green is the memory saved, to scale."),
    "italy-1": (italy(0), f"{SITE}/projects/energy-forecast/", "Energy Forecast IT: a map of the 7 zones of the Italian power market, whose prices it forecasts 96 hours ahead. Green is the share of error it removes one hour ahead, against the price of a week before."),
    "agentrial": (agentrial, f"{SITE}/projects/agentrial/", "agentrial: 7 tests of an AI agent, 20 runs each, one cell per run. 8 failed."),
    "italy-2": (italy(1), f"{SITE}/projects/energy-forecast/", "The south of the map."),
    "atlas": (atlas, f"{SITE}/projects/atlas-mm/", "atlas-mm: what two market makers hold over 5,000 steps of the same market. Both lose money."),
    "rounding": (rounding, f"{SITE}/projects/verify-cbl/", "Verify-CBL: 42 rounding cases, 19 settled by the Z3 solver."),
    "genres": (genres, f"{SITE}/projects/music-genre-classification/", "Music genres: the confusion matrix of ten genres. 82.3 percent of the clips are right."),
    "chess": (chess, f"{SITE}/projects/chessboard-js/", "Chessboard.js: fool's mate on the board."),
}

# rows of (height, [(tile, width), ...]). Both walls hang the same tiles in the same order.
PHONE = 360, [
    (434, [("hero", 360)]),
    (46, [("portfolio", 150), ("linkedin", 120), ("email", 90)]),
    (194, [("paper", 360)]),
    (225, [("room", 360)]),
    (150, [("ttsem", 360)]),
    (190, [("bcg", 180), ("landfills", 180)]),
    (220, [("pvsite", 360)]),
    (148, [("branches", 180), ("italy-1", 180)]),
    (154, [("agentrial", 180), ("italy-2", 180)]),
    (150, [("atlas", 360)]),
    (150, [("rounding", 120), ("genres", 120), ("chess", 120)]),
]
DESKTOP = 840, [
    (306, [("hero", 840)]),
    (54, [("portfolio", 392), ("linkedin", 256), ("email", 192)]),
    (250, [("paper", 480), ("room", 360)]),
    (210, [("ttsem", 560), ("bcg", 280)]),
    (230, [("landfills", 300), ("pvsite", 540)]),
    (148, [("branches", 560), ("italy-1", 280)]),
    (154, [("agentrial", 560), ("italy-2", 280)]),
    (190, [("atlas", 360), ("rounding", 160), ("genres", 160), ("chess", 160)]),
]
WALLS = {"phone": PHONE, "desk": DESKTOP}
FROM = 1012  # px: from this window on GitHub gives the README 580 px or more


def sizes(wall):
    full, rows = wall
    out = {}
    for h, tiles in rows:
        assert sum(w for _, w in tiles) == full, tiles
        out.update({name: (w, h) for name, w in tiles})
    return out


def percent(w, full):
    return f"{w / full * 100:.4f}".rstrip("0").rstrip(".") + "%"


def readme(moving):
    """one paragraph of linked pictures; the first <source> that matches the reader wins"""
    phone, desk = sizes(PHONE), sizes(DESKTOP)
    assert list(phone) == list(desk) == list(TILES)
    wall = "<p>"
    for name, (_, link, alt) in TILES.items():
        width = {"phone": percent(phone[name][0], PHONE[0]), "desk": percent(desk[name][0], DESKTOP[0])}
        sources, plain = "", f"{name}-phone-light.svg"
        # An SVG inside <img> does not learn that the reader wants less motion, so the still file is chosen here
        for still in (True, False) if name in moving else (False,):
            for screen in ("desk", "phone"):
                for theme in ("dark", "light"):
                    asks = [f"(min-width: {FROM}px)"] * (screen == "desk") + ["(prefers-color-scheme: dark)"] * (theme == "dark") + ["(prefers-reduced-motion: reduce)"] * still
                    if asks:
                        sources += f'<source media="{" and ".join(asks)}" width="{width[screen]}" srcset="profile/{name}-{screen}-{theme}{"-still" * still}.svg"\n>'
        if name == "room":
            sources, plain = f'<source media="(min-width: {FROM}px)" width="{width["desk"]}" srcset="profile/room-desk.webp"\n>', "room-phone.webp"
        # line breaks only inside the tags: a space between two tiles would break the row
        wall += f'<a href="{link}"><picture\n>{sources}<img src="profile/{plain}" width="{width["phone"]}" align="top" alt="{html.escape(alt)}"></picture></a\n>'
    wall += "</p>\n"
    (REPO / "README.md").write_text(wall + "\n" + (HERE / "source/words.md").read_text())


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob("*.*"):
        old.unlink()
    moving = set()
    for screen, wall in WALLS.items():
        for name, (w, h) in sizes(wall).items():
            if name == "room":
                room(w, h, screen == "phone", OUT / f"room-{screen}.webp")
                continue
            for theme in THEMES:
                t = Tile(name, w, h, screen == "phone", theme)
                TILES[name][0](t)
                (OUT / f"{name}-{screen}-{theme}.svg").write_text(t.svg())
                if t.css:
                    moving.add(name)
                    (OUT / f"{name}-{screen}-{theme}-still.svg").write_text(t.svg(still=True))
    readme(moving)
    for screen in WALLS:
        files = {f.stem: f.stat().st_size / 1024 for f in [*OUT.glob(f"*-{screen}-light.svg"), OUT / f"room-{screen}.webp"]}
        heavy = max(files, key=files.get)
        print(f"{screen}: {len(files)} tiles, {sum(files.values()):.0f} KB, largest {heavy} {files[heavy]:.0f} KB")
    print("moving:", ", ".join(sorted(moving)), "| files:", len(list(OUT.iterdir())), f"{sum(f.stat().st_size for f in OUT.iterdir()) / 1024:.0f} KB")

#!/usr/bin/env python3
"""Draw the profile README that has a chessboard in it, and write it.

Run:    python3 profile/directions/play/build.py              writes README.md and img/ in this folder
        python3 profile/directions/play/build.py --publish    writes the README.md of the repository and profile/play/
Needs:  pip install fonttools brotli

Every drawing for a phone is eight squares wide. The words between them are the text of GitHub, so they are
sharp, can be selected and grow with the reader's settings: README.template.md holds them. A drawing exists
light and dark, and a second time without motion if it moves. The first frame of a drawing that moves is the
finished drawing, because an app may stop there, and no drawing loses its green while it moves: a visitor
arrives at a second of the loop that nobody chose.

The board replays the last three moves of a real game and stops at the position that opens at /play/ on the
site. Both read data/figures/chess.json, so they always show the same one.
"""
import html, json, pathlib, re, sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[2]
SITE = "https://alepot55.github.io/alepot55"
PUBLISH = "--publish" in sys.argv
README = REPO / "README.md" if PUBLISH else HERE / "README.md"
IMG = REPO / "profile/play" if PUBLISH else HERE / "img"

# The page of GitHub is #ffffff or #0d1117, and paper is that page. The roles are those of app/globals.css. At night a
# thin mark (ink) gives more light than a large one (area), the ground is a step over the page, and the greens go
# from the darkest to the lightest, where by day they go from the lightest to the darkest.
THEMES = {
    "light": dict(paper="#ffffff", ink="#000000", area="#000000", on_area="#ffffff", mute="#59636e", field="#ededed", low="#cfcfcf",
                  out="#00854a", land=("#9fd0b3", "#5fb084", "#00854a", "#00542e"), pale="#f4f4f4", deep="#c4c4c4", mark="#5fb084"),
    "dark": dict(paper="#0d1117", ink="#e6edf3", area="#c9d1d9", on_area="#0d1117", mute="#9198a1", field="#1b2129", low="#3d444d",
                 out="#12935a", land=("#0b5535", "#0e7446", "#12935a", "#6fd6a5"), pale="#7d848d", deep="#565d66", mark="#0b8a50"),
}
W = 360  # drawing units across the eight squares
S = W / 8
SMALL = 16  # 12 CSS px in the narrowest column of GitHub, 278 px
FULL, HALF = 846, 423  # a drawing for the wide column, in its CSS px


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


def num(v, places=2):
    s = f"{v:.{places}f}"
    s = s.rstrip("0").rstrip(".") if "." in s else s
    return "0" if s in ("-0", "") else s


def mix(a, b, share):
    """color-mix() of the stylesheet, worked out here"""
    parts = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x * share + y * (1 - share)):02x}" for x, y in zip(parts(a), parts(b)))


# ---- type ---------------------------------------------------------------------------------------


class Face:
    """One static cut of the typeface of the site, set as outlines: a README cannot load a font."""

    def __init__(self, **axes):
        font = instantiateVariableFont(TTFont(REPO / "app/fonts/Archivo-Variable.woff2"), axes)
        self.cmap, self.glyphs, self.upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm

    def width(self, s, size):
        return sum(self.glyphs[self.cmap[ord(c)]].width for c in s) * size / self.upm

    def edge(self, c, size, side):
        """the empty strip at the left (0) or at the right (1) of a letter"""
        pen, glyph = BoundsPen(self.glyphs), self.glyphs[self.cmap[ord(c)]]
        glyph.draw(pen)
        return (glyph.width - pen.bounds[2] if side else pen.bounds[0]) * size / self.upm

    def ink(self, s, size):
        return self.width(s, size) - self.edge(s[0], size, 0) - self.edge(s[-1], size, 1)

    def path(self, s, x, y, size):
        """the ink of the first letter starts at x"""
        pen, k = SVGPathPen(self.glyphs, ntos=lambda v: num(v, 1)), size / self.upm
        x -= self.edge(s[0], size, 0)
        for c in s:
            glyph = self.glyphs[self.cmap[ord(c)]]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += glyph.width * k
        return pen.getCommands()


BOLD, SANS = Face(wght=600, wdth=88), Face(wght=500, wdth=88)
CAP, TALL = 0.686, 0.73  # the height of a capital, and of an l, in sizes


class Sheet:
    """A drawing of w by h units, and the marks it is made of. Under it, `foot` units stay empty for the words."""

    def __init__(self, c, w, h, ground="paper", least=SMALL, foot=10):
        self.c, self.w, self.h, self.least, self.foot = c, w, h, least, foot
        self.body, self.css, self.defs = [], [], []
        self.rect(0, 0, w, h, c[ground])

    def add(self, s):
        self.body.append(s)

    def rect(self, x, y, w, h, fill, extra=""):
        self.add(f'<path fill="{fill}"{extra} d="M{num(x)} {num(y)}h{num(w)}v{num(h)}h{num(-w)}z"/>')

    def text(self, s, x, y, size, fill, face=SANS, middle=False, extra=""):
        assert size >= self.least, (s, size)
        wide = face.ink(s, size)
        if middle:
            x -= wide / 2
        assert x >= -0.01 and x + wide <= self.w + 0.01, (s, x, wide)
        self.add(f'<path fill="{fill}"{extra} d="{face.path(s, x, y, size)}"/>')
        return x + wide

    def button(self, s, x, y, w, h, size):
        self.rect(x, y, w, h, self.c["area"])
        self.text(s, x + w / 2, y + h / 2 + CAP * size / 2, size, self.c["on_area"], BOLD, middle=True)

    def svg(self, still):
        # what only the motion shows stays out of the still file
        css = f'<style>{"".join(self.css)}</style>' if self.css and not still else ""
        defs = f'<defs>{"".join(self.defs)}</defs>' if self.defs else ""
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {num(self.w)} {num(self.h + self.foot)}" width="{num(self.w)}" height="{num(self.h + self.foot)}">'
                f'{css}{defs}{"".join(b for b in self.body if not (still and "data-moves" in b))}</svg>\n'.replace(" data-moves", ""))


def frames(name, loop, steps, extra=""):
    """keyframes from (second, declarations). Every one starts and ends on the finished drawing"""
    assert all(0 <= t <= loop for t, _ in steps), (name, steps)
    body = "".join(f"{num(t / loop * 100, 3)}%{{{css}}}" for t, css in steps)
    return f"#{name}{{animation:{name} {num(loop)}s infinite{extra}}}@keyframes {name}{{{body}}}"


def shown(name, loop, spans, first=False):
    """visible from second a to second b, for every (a, b). `first`: it is part of the finished drawing"""
    steps = [(0, f"visibility:{'visible' if first else 'hidden'}")]
    for a, b in spans:
        steps += [(a, "visibility:visible")] * (a > 0) + [(b, "visibility:hidden")] * (b < loop)
    return frames(name, loop, steps + [(loop, f"visibility:{'visible' if first else 'hidden'}")], " step-end")


# ---- his name, and where to go ------------------------------------------------------------------

NAME, ROLE, PLACE = "Alessandro Potenza", "Forward Deployed AI Engineer", "BCG X, Milan"


def name(c):
    """two lines as wide as the column, so that the work under them is on the first screen of a phone too"""
    size, small = W / BOLD.ink(NAME, 1), W / SANS.ink(f"{ROLE}, {PLACE}", 1)
    t = Sheet(c, W, 64, foot=0)
    t.text(NAME, 0, TALL * size, size, c["ink"], BOLD)
    t.text(f"{ROLE}, {PLACE}", 0, 58, small, c["ink"])
    return t


def name_wide(c):
    """two halves, the same two as the rows below: his name over the words, his work over the figures"""
    size = (HALF - 22) / BOLD.ink(NAME, 1)
    t = Sheet(c, FULL, 52, least=18, foot=0)
    t.text(NAME, 0, 41, size, c["ink"], BOLD)
    t.text(ROLE, HALF, 18.5, 21, c["ink"])
    t.text(PLACE, HALF, 44, 21, c["mute"])
    return t


def door(label, wide, ground, ink, high=48, foot=8, size=18):
    def draw(c):
        t = Sheet(c, wide, high, foot=foot)
        t.rect(0, 0, wide, high, c[ground])
        t.text(label, 12, high / 2 + CAP * size / 2, size, c[ink], BOLD)
        return t

    return draw


# ---- pvsite -------------------------------------------------------------------------------------


def pvsite(c):
    """the province of Viterbo on a board: a cell of the map is 600 metres, so a square is 12 kilometres"""
    m = data("viterbo")
    cells, ranks = 20, 7
    k = S / cells
    t = Sheet(c, W, ranks * S)
    for r in range(ranks):
        for f in range(8):
            if (r + f) % 2:
                t.rect(f * S, r * S, S, S, c["field"])
    dx, dy = (W - m["w"] * k) / 2, (ranks * S - m["h"] * k) / 2
    place = f'transform="translate({num(dx)} {num(dy)}) scale({num(k, 4)})"'
    t.add(f'<g {place}><path fill="{c["low"]}" d="{m["base"]}"/>'
          + "".join(f'<path fill="{fill}" d="{d}"/>' for fill, d in zip(c["land"], m["kept"])) + "</g>")

    # the land is read square by square, from the top left to the bottom right: four squares are dark at a time,
    # and what they leave behind is what came out
    loop, start, step, dark = 16, 8, 0.11, 4
    runs = [(int(x), int(y), int(w)) for x, y, w in re.findall(r"M(\d+) (\d+)h(\d+)", m["base"])]
    windows, order = "", 0
    for r in range(ranks):
        for f in range(8):
            x0, x1 = (f * S - dx) / k, ((f + 1) * S - dx) / k
            y0, y1 = (r * S - dy) / k, ((r + 1) * S - dy) / k
            if not any(x < x1 and x + w > x0 and y0 - 1 < y < y1 for x, y, w in runs):
                continue
            at = start + order * step
            windows += f'<path id="q{order}" visibility="hidden" d="M{num(f * S)} {num(r * S)}h{num(S)}v{num(S)}h{num(-S)}z"/>'
            t.css.append(shown(f"q{order}", loop, [(at, at + dark * step)]))
            order += 1
    t.defs.append(f'<clipPath id="unread">{windows}</clipPath>')
    t.add(f'<g clip-path="url(#unread)" data-moves><g {place}><path fill="{c["area"]}" d="{m["base"]}"/></g></g>')

    # what it is, in the corner that the province leaves empty and a phone shows first
    t.text("pvsite", 4.5 * S, 30, 34, c["ink"], BOLD)
    for i, line in enumerate(("Where a solar", "plant may go")):
        t.text(line, 4.5 * S, 52 + i * 20, 18, c["ink"])
    # the scale is a square of the board, another one that is empty
    x, y = S, 6 * S
    t.text("12 km", x + S / 2, y + S - 13, SMALL, c["ink"], middle=True)
    t.add(f'<path fill="none" stroke="{c["ink"]}" stroke-width="1.5" d="M{num(x + 1)} {num(y + S - 7)}v5m0-2.5H{num(x + S - 1)}m0-2.5v5"/>')
    return t


# ---- Energy Forecast ----------------------------------------------------------------------------


def zones(c):
    """Italy, then its seven price zones, each on its own square and filled to the share of error removed"""
    z, side = data("zones"), 2 * S
    t = Sheet(c, W, 2 * side)
    loop, start, step = 16, 3, 0.45
    every = [("it", z["zones"], z["box"])] + [(a["id"], [a], a["box"]) for a in sorted(z["zones"], key=lambda a: (a["box"][1], a["box"][0]))]
    for n, (key, shapes, (x0, y0, x1, y1)) in enumerate(every):
        col, row = n % 4, n // 4
        if (col + row) % 2:
            t.rect(col * side, row * side, side, side, c["field"])
        # the number stands in the first 24 units of the square, the zone in the rest
        k = min((side - 14) / (x1 - x0), (side - 32) / (y1 - y0))
        dx, dy = (col + 0.5) * side - (x0 + x1) / 2 * k, row * side + (24 + side - 6) / 2 - (y0 + y1) / 2 * k
        move = lambda d: re.sub(r"([\d.]+) ([\d.]+)", lambda m: f"{num(float(m[1]) * k + dx, 1)} {num(float(m[2]) * k + dy, 1)}", d)
        label = lambda s, face=SANS: t.text(s, col * side + 7, row * side + 19, 17, c["ink"], face)
        if key == "it":
            t.add(f'<path fill="{c["area"]}" stroke="{c["paper"]}" stroke-width=".8" d="{"".join(move(a["d"]) for a in shapes)}"/>')
            label("7 zones")
            continue
        a = shapes[0]
        label(f"{round((1 - a['rmae']) * 100)}%", BOLD)
        top, bottom = a["level"] * k + dy, y1 * k + dy
        # one zone at a time runs dry and fills again, so the others are always there to compare it with
        at = start + (n - 1) * step
        t.defs.append(f'<clipPath id="{key}"><path id="g{n}" d="M{num(col * side)} {num(top)}h{num(side)}V{num(bottom + 1)}h{num(-side)}z"/></clipPath>')
        t.defs.append(f'<path id="z{n}" d="{move(a["d"])}"/>')
        t.css.append(f"#g{n}{{transform-origin:0 {num(bottom)}px}}")
        t.css.append(frames(f"g{n}", loop, [(0, "transform:none"), (at, "transform:none;animation-timing-function:cubic-bezier(.5,0,.8,.4)"),
                                            (at + 0.4, "transform:scaleY(0);animation-timing-function:cubic-bezier(.2,0,0,1)"), (at + 1.5, "transform:none"), (loop, "transform:none")]))
        t.add(f'<use href="#z{n}" fill="{c["low"]}"/><use href="#z{n}" fill="{c["out"]}" clip-path="url(#{key})"/>')
    return t


# ---- the board ----------------------------------------------------------------------------------

BACK = "rnbqkbnr"
GAME = data("chess")["positions"][0]
COUNT = {2: "two", 3: "three"}


def replay(moves):
    """follows the 32 pieces: where each one goes and when, and who is taken"""
    pieces = {}
    for f in range(8):
        for r, kind in ((0, BACK[f] + "w"), (1, "pw"), (6, "pb"), (7, BACK[f] + "b")):
            pieces[(f, r)] = dict(kind=kind, path=[(0, (f, r))], taken=None)
    every = list(pieces.values())
    cell = lambda s: (ord(s[0]) - 97, int(s[1]) - 1)
    for n, m in enumerate(moves, 1):
        a, b = cell(m[:2]), cell(m[2:4])
        assert len(m) == 4, "a promotion is not drawn yet"
        piece = pieces.pop(a)
        if b in pieces:
            pieces.pop(b)["taken"] = n
        else:
            assert piece["kind"][0] != "p" or a[0] == b[0], "a pawn taken in passing is not drawn yet"
        piece["path"].append((n, b))
        pieces[b] = piece
        if piece["kind"][0] == "k" and abs(a[0] - b[0]) == 2:
            home, to = ((7, a[1]), (5, a[1])) if b[0] == 6 else ((0, a[1]), (3, a[1]))
            rook = pieces.pop(home)
            rook["path"].append((n, to))
            pieces[to] = rook
    return every


class Game:
    """The position, and the clock of the last three moves: it asks, takes them back one by one, plays them again and
    asks. The question is on the board for more than two thirds of the loop."""

    moves, sans = GAME["moves"].split(), GAME["san"].split()
    last = len(moves)
    first = last - 6  # the half moves up to here are never seen
    ask, undo, wait, beat, slide = 5, 0.2, 0.5, 0.6, 0.3
    begin = ask + (last - first) * undo + wait
    end = begin + (last - first) * beat
    loop = 18
    title = f"White to move, mate in {COUNT[GAME['mate']]}"

    assert last % 2 == 0, "Black has moved last"
    assert (loop - (end - ask)) / loop > 2 / 3

    @classmethod
    def plays(cls, n):
        return cls.begin + (n - cls.first - 1) * cls.beat

    @classmethod
    def takes_back(cls, n):
        return cls.ask + (cls.last - n) * cls.undo

    @classmethod
    def board(cls, t, left, top, square):
        """the 64 squares, the last move, and the pieces, in the units of a board of 360"""
        c, loop, slide = t.c, cls.loop, cls.slide
        t.add(f'<g transform="translate({num(left)} {num(top)}) scale({num(square / S, 4)})">')
        t.rect(0, 0, W, W, c["pale"])
        t.add(f'<path fill="{c["deep"]}" d="' + "".join(f"M{num(f * S)} {num(r * S)}h{num(S)}v{num(S)}h{num(-S)}z" for r in range(8) for f in range(8) if (r + f) % 2) + '"/>')
        xy = lambda s: (s[0] * S, (7 - s[1]) * S)

        # a move leaves two green squares, as on the site: the same shares of the same colours
        for n in range(cls.first + 1, cls.last + 1):
            both = ""
            for s in (cls.moves[n - 1][:2], cls.moves[n - 1][2:4]):
                f, r = ord(s[0]) - 97, int(s[1]) - 1
                dark = (f + r) % 2 == 0
                x, y = xy((f, r))
                both += f'<path fill="{mix(c["mark"], c["deep" if dark else "pale"], 0.4 if dark else 0.25)}" d="M{num(x)} {num(y)}h{num(S)}v{num(S)}h{num(-S)}z"/>'
            stays = n == cls.last
            t.css.append(shown(f"m{n}", loop, [(0, cls.ask), (cls.plays(n), loop)] if stays else [(cls.plays(n), cls.plays(n + 1))], first=stays))
            t.add(f'<g id="m{n}"{"" if stays else " visibility=" + chr(34) + "hidden" + chr(34) + " data-moves"}>{both}</g>')

        pieces = [p for p in replay(cls.moves) if p["taken"] is None or p["taken"] > cls.first]
        for kind in sorted({p["kind"] for p in pieces}):
            art = (REPO / f"public/pieces/{kind}.svg").read_text()
            t.defs.append(f'<g id="{kind}">{art[art.index(">") + 1 : art.rindex("</svg>")]}</g>')
        # who moves last lies on top, and a piece that is taken lies under
        for i, p in enumerate(sorted(pieces, key=lambda p: (p["taken"] is None, p["path"][-1][0]))):
            path, gone, stop = p["path"], p["taken"], p["path"][-1][1]
            fx, fy = xy(stop)
            at = lambda s: f"transform:translate({num(xy(s)[0] - fx)}px,{num(xy(s)[1] - fy)}px)"
            goes = [(n, path[j][1], to) for j, (n, to) in enumerate(path[1:]) if n > cls.first]
            steps = []
            for n, a, b in reversed(goes):
                steps += [(cls.takes_back(n), at(b) + ";animation-timing-function:cubic-bezier(.4,0,.2,1)"), (cls.takes_back(n) + cls.undo * 0.9, at(a))]
            for n, a, b in goes:
                steps += [(cls.plays(n), at(a) + ";animation-timing-function:cubic-bezier(.4,0,.2,1)"), (cls.plays(n) + slide, at(b))]
            if steps:
                t.css.append(frames(f"p{i}", loop, [(0, "transform:none"), *steps, (loop, "transform:none")]))
            if gone:
                # it is back as soon as who took it leaves, and gone when that piece arrives again
                t.css.append(shown(f"o{i}", loop, [(cls.takes_back(gone) + 0.02, cls.plays(gone) + slide * 0.8)]))
            use = f'<use href="#{p["kind"]}" transform="translate(2.25 2.25) scale(.9)"/>'
            hidden = f' id="o{i}" visibility="hidden" data-moves' if gone else ""
            t.add(f'<g transform="translate({num(fx)} {num(fy)})"{hidden}>' + (f'<g id="p{i}">{use}</g>' if steps else use) + "</g>")
        t.add("</g>")


def board(c):
    """the screen that opens: the question, the board, and under it a button"""
    g, size = Game, 27
    top, gap, high = 38, 8, 52
    t = Sheet(c, W, top + W + gap + high)
    t.text(g.title, 0, 26, size, c["ink"], BOLD, extra=' id="ask"')
    t.css.append(shown("ask", g.loop, [(0, g.ask), (g.end, g.loop)], first=True))
    t.text("The last three moves", 0, 26, size, c["ink"], BOLD, extra=' id="back" visibility="hidden" data-moves')
    t.css.append(shown("back", g.loop, [(g.ask, g.begin)]))
    for n in range(g.first + 1, g.last + 1):
        t.text(f"{(n + 1) // 2}{'.' if n % 2 else '...'} {g.sans[n - 1]}", 0, 26, size, c["ink"], BOLD, extra=f' id="s{n}" visibility="hidden" data-moves')
        t.css.append(shown(f"s{n}", g.loop, [(g.plays(n), g.plays(n + 1))]))
    g.board(t, 0, top, S)
    t.button("Tap to play it on the site", 0, top + W + gap, W, high, 22)
    return t


def board_wide(c):
    """the same, side by side: at the left the question, the score and the button"""
    g, left, size = Game, HALF - 22, 54
    top = (TALL - CAP) * size  # an l is taller than a capital, and it is the capital that is level with the board
    low = top + HALF
    t = Sheet(c, FULL, low, least=18)
    a, b = g.title.split(", ")
    for lines, name, spans, first in (((a + ",", b), "ask", [(0, g.ask), (g.end, g.loop)], True), (("The last", "three moves"), "back", [(g.ask, g.end)], False)):
        for i, line in enumerate(lines):
            t.text(line, 0, TALL * size + i * size * 1.04, size, c["ink"], BOLD, extra=f' id="{name}{i}"' + ("" if first else ' visibility="hidden" data-moves'))
            t.css.append(shown(f"{name}{i}", g.loop, spans, first))
    # the score of those moves, and the one that is missing
    y0, row, col = (TALL + 1.04) * size + 62, 34, (0, 50, 160)
    for n in range(g.first + 1, g.last + 1):
        i, black = (n - g.first - 1) // 2, (n - g.first - 1) % 2
        if not black:
            t.text(f"{(n + 1) // 2}.", col[0], y0 + i * row, 23, c["mute"], extra=f' id="n{n}"')
            t.css.append(shown(f"n{n}", g.loop, [(0, g.takes_back(n)), (g.plays(n), g.loop)], first=True))
        t.text(g.sans[n - 1], col[1 + black], y0 + i * row, 23, c["ink"], extra=f' id="s{n}"')
        t.css.append(shown(f"s{n}", g.loop, [(0, g.takes_back(n)), (g.plays(n), g.loop)], first=True))
    t.text(f"{g.last // 2 + 1}.", col[0], y0 + 3 * row, 23, c["mute"], extra=' id="n"')
    t.text("?", col[1], y0 + 3 * row, 23, c["ink"], BOLD, extra=' id="s"')
    for key in "ns":
        t.css.append(shown(key, g.loop, [(0, g.ask), (g.end, g.loop)], first=True))
    t.text("The page plays Black, and answers.", 0, low - 78, 20, c["ink"])
    t.button("Play it on the site", 0, low - 60, left, 60, 24)
    g.board(t, HALF, top, HALF / 8)
    return t


# ---- agents and models --------------------------------------------------------------------------


def tile(c, w, h, title, line, least, left, right):
    """one of a row. `left` and `right` are its share of the gaps"""
    t = Sheet(c, w, h, least=least)
    t.rect(left, 0, w - left - right, h, c["field"])
    t.text(title, left + 12, 34, 28, c["ink"], BOLD)
    t.text(line, left + 12, 57, 18 if least > SMALL else 17, c["ink"])
    return t


def trials(w, h, least, right):
    """7 tests of an agent, 20 runs each"""

    def draw(c):
        t = tile(c, w, h, "agentrial", "7 tests, 20 runs each", least, 0, right)
        cases = data("trials")["cases"]
        cw, ch = (w - right + 1) / 20, (h - 70 + 1) / len(cases)
        cells = lambda column, want: "".join(f"M{num(column * cw)} {num(70 + r * ch)}h{num(cw - 1)}v{num(ch - 1)}h{num(1 - cw)}z" for r, case in enumerate(cases) if case["passed"][column] in want)
        t.add(f'<path fill="{c["low"]}" d="{"".join(cells(i, "01") for i in range(20))}"/>')
        # it goes back to three runs of each test, and then the others come: a failure shows only when a test runs again
        loop, clear, start, step, keep = 16, 3.6, 4.5, 0.2, 3
        for i in range(20):
            late = i >= keep
            if late:
                t.css.append(shown(f"r{i}", loop, [(0, clear), (start + (i - keep) * step, loop)], first=True))
            marks = "".join(f'<path fill="{c[fill]}" d="{cells(i, want)}"/>' for fill, want in (("out", "1"), ("area", "0")) if cells(i, want))
            t.add(f'<g id="r{i}">{marks}</g>' if late else marks)
        return t

    return draw


def landfill(w, h, cell, least, left, right):
    """to scale: a cell of the coarse map is 38.4 metres, a heap of waste 7.5"""

    def draw(c):
        t = tile(c, w, h, "Landfills", "Master's thesis", least, left, right)
        x, y, heap = w - right - cell, h - cell, 7.5 * cell / 38.4
        small = 18 if least > SMALL else SMALL
        t.rect(x, y, cell, cell, c["area"])
        t.rect(x + 10, y + 11, heap, heap, c["out"])
        t.text("7.5 m heap", x + 10, y + 11 + heap + small + 2, small, c["on_area"])
        t.text("38 m cell", x + 10, h - 11, small, c["on_area"])
        return t

    return draw


# ---- open source --------------------------------------------------------------------------------

REPOS = ("LLVM", "Triton", "PyTorch")


def landed(t, left, top, wide, high, size):
    """one square for each patch that landed, and they come in the order they landed"""
    every = sorted(data("landed"), key=lambda p: p["to"])
    loop, clear, start, step, keep = 16, 5.4, 6.2, 0.16, 3
    side, h = (wide - left) / 7, high / 3
    for r, repo in enumerate(REPOS):
        mine = [i for i, p in enumerate(every) if p["repo"] == repo]
        assert len(mine) == 7, (repo, mine)
        t.text(repo, 0 if left < 70 else 13.3, top + r * h + (h + 2) / 2 + CAP * size / 2, size, t.c["ink"], BOLD)
        for i, order in enumerate(mine):
            x, y = left + i * side + 2, top + r * h + 2
            t.rect(x, y, side - 2, h - 2, t.c["low"])
            still = ""
            if order >= keep:
                t.css.append(shown(f"l{order}", loop, [(0, clear), (start + (order - keep) * step, loop)], first=True))
                still = f' id="l{order}"'
            t.rect(x, y, side - 2, h - 2, t.c["out"], still)
    return t


def patches(c):
    return landed(Sheet(c, W, 98), 66, -1, W, 99, 17)


def patches_wide(c):
    return landed(tile(c, 282, 200, "21 patches", "landed in three compilers", 18, 1.3, 0), 84, 69, 282, 131, 18)


# ---- the README ---------------------------------------------------------------------------------

SITE_BOARD = f"{SITE}/play/#{GAME['id']}"
# name: (drawing, link, alt, width on a phone, drawing for a wide column, width there)
DRAWINGS = {
    "name": (name, f"{SITE}/", f"{NAME}, {ROLE}, {PLACE}", "100%", name_wide, "100%"),
    "portfolio": (door("Portfolio", 4 * S, "area", "on_area"), f"{SITE}/", "Portfolio", "50%", door("Portfolio", 188, "area", "on_area", 46, 0), "22%"),
    "linkedin": (door("LinkedIn", 2 * S, "field", "ink"), "https://linkedin.com/in/alepot55", "LinkedIn", "25%", door("LinkedIn", 101, "field", "ink", 46, 0), "12%"),
    "email": (door("Email", 2 * S, "field", "ink"), "mailto:ap.alessandro.potenza@gmail.com", "Email", "25%", door("Email", 101, "field", "ink", 46, 0), "12%"),
    "pvsite": (pvsite, f"{SITE}/projects/pvsite/", "pvsite, where a solar plant may go. The province of Viterbo on a board whose squares are 12 kilometres wide. Grey is all the land, green the land the law leaves: 45,728 of 677,534 parcels.", "100%", None, "50%"),
    "zones": (zones, f"{SITE}/projects/energy-forecast/", "Italy, and its seven power price zones one by one, each green up to the share of error the model removes: "
              + ", ".join(f"{z['name']} {round((1 - z['rmae']) * 100)} percent" for z in data("zones")["zones"]) + ".", "100%", None, "50%"),
    "board": (board, SITE_BOARD, f"{Game.title}. A chessboard with the last three moves of the game {GAME['white']} played in {GAME['place']} in {GAME['year']}. It opens the same position on my site, on a board that answers.", "100%", board_wide, "100%"),
    "agentrial": (trials(4 * S, 170, SMALL, 1), f"{SITE}/projects/agentrial/", "agentrial: 7 tests of an AI agent, 20 runs each, one cell for each run. 132 passed and 8 failed.", "50%", trials(282, 200, 18, 1.3), "33.33%"),
    "landfills": (landfill(4 * S, 170, 104, SMALL, 1, 0), f"{SITE}/projects/perivallon-thesis/", "Landfills, my master's thesis: a heap of waste of 7.5 metres, to scale in a cell of 38 metres.", "50%", landfill(282, 200, 134, 18, 0.7, 0.7), "33.33%"),
    "patches": (patches, f"{SITE}/projects/upstream-compilers/", "21 green squares, one for each patch that landed: 7 in LLVM, 7 in Triton, 7 in PyTorch.", "100%", patches_wide, "33.33%"),
}
WIDE = "(min-width: 1012px)"  # from here on GitHub gives the README 578 px or more
DARK, STILL = "(prefers-color-scheme: dark)", "(prefers-reduced-motion: reduce)"
RIGHT = {"pvsite", "zones"}  # beside the words, where the column is wide


def picture(key, moves, folder):
    """The first <source> that matches wins, and its width too: that is how one README has two layouts."""
    _, link, alt, narrow, wide_art, wide = DRAWINGS[key]
    sources = ""
    for still in (True, False) if moves else (False,):
        for screen in (True, False):
            for dark in (True, False):
                if screen and not wide_art and wide == narrow:
                    continue
                asks = [WIDE] * screen + [DARK] * dark + [STILL] * still
                if asks:
                    art = f"{key}{'-wide' if screen and wide_art else ''}-{'dark' if dark else 'light'}{'-still' if still else ''}.svg"
                    sources += f'<source media="{" and ".join(asks)}" width="{wide if screen else narrow}" srcset="{folder}/{art}"\n>'
    side = "right" if key in RIGHT else "top"
    # line breaks only inside the tags: a space between two pictures would break their row
    return f'<a href="{link}"><picture\n>{sources}<img src="{folder}/{key}-light.svg" width="{narrow}" align="{side}" alt="{html.escape(alt)}"></picture></a\n>'


def main():
    IMG.mkdir(parents=True, exist_ok=True)
    for old in IMG.glob("*.svg"):
        old.unlink()
    moving, weight = set(), {}
    for key, (draw, *_, wide_art, _w) in DRAWINGS.items():
        for part, art in ((key, draw), (f"{key}-wide", wide_art)):
            if not art:
                continue
            for theme, c in THEMES.items():
                sheet = art(c)
                (IMG / f"{part}-{theme}.svg").write_text(sheet.svg(still=False))
                weight[f"{part}-{theme}"] = len(sheet.svg(still=False)) / 1024
                if sheet.css:
                    moving.add(key)
                    (IMG / f"{part}-{theme}-still.svg").write_text(sheet.svg(still=True))
    folder = IMG.relative_to(README.parent).as_posix()
    words = (HERE / "README.template.md").read_text()
    # {{a b}} is a row of drawings. With a slash at the end, what follows starts under the figure beside it
    words = re.sub(r"\{\{([a-z ]+)(/?)\}\}", lambda m: "<p>" + "".join(picture(k, k in moving, folder) for k in m[1].split()) + '<br clear="all">' * bool(m[2]) + "</p>", words)
    README.write_text(words.replace("{play}", SITE_BOARD))
    light = {k: v for k, v in weight.items() if k.endswith("light")}
    print(f"{README.relative_to(REPO)}: {len(words) / 1024:.0f} KB of text, {len(light)} drawings, {sum(light.values()):.0f} KB, largest " + ", ".join(f"{k} {v:.0f}" for k, v in sorted(light.items(), key=lambda i: -i[1])[:3]) + f". Moving: {', '.join(sorted(moving))}")


if __name__ == "__main__":
    main()

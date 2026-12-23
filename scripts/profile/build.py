#!/usr/bin/env python3
"""Draw the figures of the GitHub profile README into profile/.

Run:    python3 scripts/profile/build.py
Needs:  pip install fonttools brotli pillow

A README cannot load a font or a stylesheet, so all text is set here as outlines from the two
typefaces of the site. Each figure comes in four files: light and dark, for a wide and for a narrow
column. The data is what the site draws, read from data/figures. The icon and the link preview of
the site come from here too.
"""
import base64, io, json, pathlib, re
from datetime import date

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "profile"
FONTS = ROOT / "app/fonts"

THEMES = {
    "light": dict(ink="#000000", mute="#59636e", line="#cfcfcf", field="#ececec", shade="#dcdcdc", out="#00854a", paper="#ffffff", soft="#7fc2a4", dim="#a3a3a3", land=("#9fd0b3", "#5fb084", "#00854a", "#00542e")),
    "dark": dict(ink="#f0f6fc", mute="#9198a1", line="#3d444d", field="#21262d", shade="#30363d", out="#2ea56a", paper="#0d1117", soft="#1d5f40", dim="#6e7681", land=("#1d5f40", "#26804f", "#2ea56a", "#86dcae")),
}


def data(name):
    return json.loads((ROOT / f"data/figures/{name}.json").read_text())


# ---- type ---------------------------------------------------------------------------------------


class Face:
    """One static cut of a variable font, set as SVG paths."""

    def __init__(self, file, **axes):
        self.font = instantiateVariableFont(TTFont(FONTS / file), axes)
        self.cmap = self.font.getBestCmap()
        self.glyphs = self.font.getGlyphSet()
        self.upm = self.font["head"].unitsPerEm

    def width(self, text, size):
        return sum(self.glyphs[self.cmap[ord(c)]].width for c in text) * size / self.upm

    def path(self, text, x, y, size):
        pen = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        k = size / self.upm
        for c in text:
            glyph = self.glyphs[self.cmap[ord(c)]]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
            x += glyph.width * k
        return pen.getCommands()


SANS = Face("Archivo-Variable.woff2", wght=500, wdth=88)
BOLD = Face("Archivo-Variable.woff2", wght=600, wdth=88)
MONO = Face("ChivoMono-Variable.woff2", wght=430)


def text(face, s, x, y, size, fill):
    return f'<path fill="{fill}" d="{face.path(s, x, y, size)}"/>'


def svg(w, h, body, style=""):
    css = f"<style>{style}</style>" if style else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" width="{w:g}" height="{h:g}">{css}{body}</svg>\n'


def save(name, draw):
    for theme, colours in THEMES.items():
        for size in ("wide", "narrow"):
            (OUT / f"{name}-{size}-{theme}.svg").write_text(draw(colours, size == "narrow"))


# ---- the first figure: 32 lanes of one tile -----------------------------------------------------

OPEN_IN_TILE = set(data("tile-open"))
UPSTREAM = data("upstream")
TILE = [p for p in UPSTREAM if p["state"] == "landed" or p["n"] in OPEN_IN_TILE]
LANES = [p["title"] for p in TILE]
COLS = 79

SWEEP = """
.s{transform-origin:0 0;animation:s 1.2s steps(79,end) both}
@keyframes s{from{transform:scaleX(0)}}
@media (prefers-reduced-motion:reduce){.s{animation:none}}
"""


def tile(c, narrow):
    """the titles stand still; the steps after the end of each one fill in from the left"""
    if narrow:
        # too small for 79 characters: every word is a bar as long as the word
        w, row = 400, 12
        ch = w / COLS
        defs = ""

        def lane(r, title):
            words = [(m.start() * ch, (len(m[0]) - 0.25) * ch) for m in re.finditer(r"\S+", title)]
            return "".join(f"M{x:.1f} {r * row + 2.6:.1f}h{l:.1f}v6.8h-{l:.1f}z" for x, l in words)

        def group(fill, state):
            return f'<path fill="{fill}" d="{"".join(lane(r, p["title"]) for r, p in enumerate(TILE) if (p["state"] == "landed") == state)}"/>'
    else:
        w = 846
        size = w / (COLS * MONO.width("0", 1))
        ch = w / COLS
        row = size * 1.25
        chars = sorted({x for t in LANES for x in t if x != " "})
        ids = {x: f"g{i}" for i, x in enumerate(chars)}
        defs = "".join(f'<path id="{ids[x]}" d="{MONO.path(x, 0, 0, size)}"/>' for x in chars)

        def lane(r, title):
            letters = "".join(f'<use href="#{ids[x]}" x="{i * ch:.1f}"/>' for i, x in enumerate(title) if x != " ")
            return f'<g transform="translate(0 {r * row + size * 0.94:.1f})">{letters}</g>'

        def group(fill, state):
            return f'<g fill="{fill}">{"".join(lane(r, p["title"]) for r, p in enumerate(TILE) if (p["state"] == "landed") == state)}</g>'

    h = row * len(TILE)
    after = "".join(
        f"M{w} {r * row:.2f}h-{(COLS - len(t) - 0.5) * ch:.1f}v{row + 0.2:.2f}h{(COLS - len(t) - 0.5) * ch:.1f}z"
        for r, t in enumerate(LANES)
        if len(t) < COLS
    )
    body = (
        f'<defs>{defs}<clipPath id="c"><rect class="s" width="{w}" height="{h:.0f}"/></clipPath></defs>'
        f'<path fill="{c["field"]}" d="{after}"/><path clip-path="url(#c)" fill="{c["out"]}" d="{after}"/>'
        + group(c["ink"], True)
        + group(c["mute"] if not narrow else c["dim"], False)
    )
    return svg(w, round(h), body, SWEEP)


# ---- every pull request, from the day it opened -------------------------------------------------

START, END = date(2026, 6, 28), date(2026, 12, 22)


def timeline(c, narrow):
    w = 400 if narrow else 846
    gutter = 0 if narrow else 96
    size = 18 if narrow else 17
    row, gap = 8.5, 17
    span = (END - START).days
    at = lambda d: gutter + (date.fromisoformat(d[:10]) - START).days / span * (w - gutter)
    y, body, marks = 0, [], []

    # legend
    x = 0
    y += size
    for state in ("landed", "open", "closed"):
        label = f'{sum(p["state"] == state for p in UPSTREAM)} {state}'
        ink = c["out"] if state == "landed" else c["mute"]
        body.append(bar(c, state, x, y - size * 0.36, 22))
        body.append(text(BOLD if state == "landed" else SANS, label, x + 30, y, size, ink))
        x += 30 + SANS.width(label, size) + 22
    y += 32

    top = y
    months = [(m, date(2026, 7 + i, 1).isoformat()) for i, m in enumerate(["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])]
    for label, d in months:
        body.append(text(SANS, label, at(d), y, size, c["mute"]))
    y += 12
    for repo in ("LLVM", "Triton", "PyTorch", "sparsify", "FlagGems"):
        prs = [p for p in UPSTREAM if p["repo"] == repo]
        if narrow:
            y += size
            body.append(text(BOLD, repo, 0, y, size, c["ink"]))
            y += 10
        else:
            body.append(text(BOLD, repo, 0, y + 10, size, c["ink"]))
        for p in prs:
            x0, x1 = at(p["from"]), at(p["to"]) if p["to"] else w
            marks.append(bar(c, p["state"], x0, y + row / 2, max(6, x1 - x0)))
            y += row
        y += 6 if narrow else gap
    grid = "".join(f"M{at(d):.1f} {top + 10}V{y - 6:.0f}" for _, d in months)
    return svg(w, round(y), f'<path stroke="{c["field"]}" d="{grid}"/>' + "".join(body) + "".join(marks))


def bar(c, state, x, mid, length):
    if state == "landed":
        return f'<path fill="{c["out"]}" d="M{x:.1f} {mid - 2.5:.1f}h{length:.1f}v5h-{length:.1f}z"/>'
    if state == "open":
        return f'<path stroke="{c["mute"]}" d="M{x:.1f} {mid:.1f}h{length:.1f}"/>'
    return f'<path stroke="{c["mute"]}" stroke-width=".9" d="M{x:.1f} {mid - 2:.1f}h{length:.1f}M{x:.1f} {mid + 2:.1f}h{length:.1f}"/>'


# ---- the tiles: a figure and its name -----------------------------------------------------------

W, H = 410, 300
LEFT = {"ttsem", "pvsite", "landfills", "atlas"}  # the others stand in the right column


def framed(name, label, note, figure):
    """figure(colours) fills a box of W by H.

    A tile is half the column at every width, so the space between two of them is drawn in: right
    of the left one, left of the right one. On a phone the same box is 150 pixels wide, so the
    words are set larger and the note takes two lines."""

    def draw(c, narrow):
        size, small, gutter, after = (40, 37, 17, 34) if narrow else (20, 17, 10, 30)
        drawing = figure(c)
        y = H + size * 1.3
        words = text(BOLD, label, 0, y, size, c["ink"])
        assert BOLD.width(label, size) <= W, (name, narrow, BOLD.width(label, size))
        lines = wrap(note, small)
        assert len(lines) <= (2 if narrow else 1), (name, narrow, lines)
        for line in lines:
            y += small * 1.3
            words += text(SANS, line, 0, y, small, c["mute"])
        h = H + size * 1.3 + small * 1.3 * (2 if narrow else 1) + after
        body = f'<g transform="translate({gutter} 0)">{drawing}{words}</g>' if name not in LEFT else drawing + words
        return svg(W + gutter, round(h), body)

    save(name, draw)


def wrap(note, size):
    lines = [""]
    for word in note.split():
        longer = f"{lines[-1]} {word}".strip()
        if SANS.width(longer, size) > W:
            lines.append(word)
        else:
            lines[-1] = longer
    return lines


def fit(w, h, body, box=(0, 0)):
    """place a drawing of w by h in the tile, as large as it goes, against the left edge"""
    k = min(W / w, H / h)
    return f'<g transform="scale({k:.4f}) translate({-box[0]} {-box[1]})">{body}</g>'


def launches(c):
    counts = [(12548, c["out"]), (1484, c["soft"]), (173, c["ink"]), (30, c["mute"])]
    rows = 102
    total = sum(n for n, _ in counts)
    cols = -(-total // rows)
    done, body = 0, ""
    for n, fill in counts:
        a, b = done, done + n
        done = b
        d = ""
        while a < b:
            col, r = divmod(a, rows)
            if r == 0 and b - a >= rows:
                full = (b - a) // rows
                d += f"M{col} 0h{full}v{rows}h-{full}z"
                a += full * rows
            else:
                run = min(rows - r, b - a)
                d += f"M{col} {r}h1v{run}h-1z"
                a += run
        body += f'<path fill="{fill}" d="{d}"/>'
    # no grid between the cells: at this size it would only shimmer
    return f'<g transform="scale({W / cols:.4f} {H / rows:.4f})">{body}</g>'


def intervals(c):
    """a recorded run of agentrial, 20 trials of seven cases: the 95 percent interval of each rate"""
    z, n = 1.959964, 20
    cases = data("trials")["cases"]
    row = H / len(cases)
    body = ""
    for i, case in enumerate(cases):
        p = case["passed"].count("1") / n
        mid = (p + z * z / (2 * n)) / (1 + z * z / n)
        half = z * (p * (1 - p) / n + z * z / (4 * n * n)) ** 0.5 / (1 + z * z / n)
        lo, hi = max(0, mid - half), min(1, mid + half)
        y, h = i * row, row - 9
        body += (
            f'<path fill="{c["field"]}" d="M0 {y:.1f}h{W}v{h:.1f}H0z"/>'
            f'<path fill="{c["out"]}" d="M{lo * W:.1f} {y:.1f}H{hi * W:.1f}v{h:.1f}H{lo * W:.1f}z"/>'
            f'<path fill="{c["ink"]}" d="M{p * W - 3:.1f} {y:.1f}h3v{h:.1f}h-3z"/>'
        )
    return body


def features(c):
    """65,536 features and the 64 one token activates, on the sequence the site uses"""
    k = W / 336
    d = "".join(
        f"M{int(0.7548776662466927 * i % 1 * 333) * k:.1f} {int(0.5698402909980532 * i % 1 * (H / k - 3)) * k:.1f}h{2.8 * k:.1f}v{2.8 * k:.1f}h-{2.8 * k:.1f}z"
        for i in range(1, 65)
    )
    return f'<path fill="{c["field"]}" d="M0 0h{W}v{H}H0z"/><path fill="{c["out"]}" d="{d}"/>'


def province(c):
    m = data("viterbo")
    kept = "".join(f'<path fill="{fill}" d="{d}"/>' for fill, d in zip(c["land"], m["kept"]))
    return fit(m["w"], m["h"], f'<path fill="{c["shade"]}" d="{m["base"]}"/>{kept}')


def italy(c):
    z = data("zones")
    x0, y0, x1, y1 = z["box"]
    body = ""
    for a in z["zones"]:
        bx0, by0, bx1, by1 = a["box"]
        body += (
            f'<clipPath id="{a["id"]}"><path d="M{bx0 - 2} {a["level"]}H{bx1 + 2}V{by1 + 2}H{bx0 - 2}z"/></clipPath>'
            f'<path fill="{c["shade"]}" d="{a["d"]}"/><path fill="{c["out"]}" clip-path="url(#{a["id"]})" d="{a["d"]}"/>'
        )
    return fit(x1 - x0, y1 - y0, body, (x0, y0))


def landfill(c):
    """210 m of ground from top to bottom, in the cells a 120 cm classifier has, and a 7.5 m object"""
    side, cell, obj = 210, 38.4, 7.5
    k = H / side
    lines = "".join(f"M{v * k:.1f} 0V{H}" for v in (cell * i for i in range(1, 8)))
    lines += "".join(f"M0 {v * k:.1f}H{W}" for v in (cell * i for i in range(1, 6)))
    x, y = 126, 77.8
    cx, cy = x // cell * cell, y // cell * cell
    return (
        f'<path fill="{c["field"]}" d="M0 0h{W}v{H}H0z"/>'
        f'<path fill="{c["ink"]}" d="M{cx * k:.1f} {cy * k:.1f}h{cell * k:.1f}v{cell * k:.1f}h-{cell * k:.1f}z"/>'
        f'<path stroke="{c["paper"]}" stroke-width="1.5" d="{lines}"/>'
        f'<path fill="{c["out"]}" d="M{x * k:.1f} {y * k:.1f}h{obj * k:.1f}v{obj * k:.1f}h-{obj * k:.1f}z"/>'
    )


def room(c):
    im = Image.open(ROOT / "public/media/splatslam.webp")
    w = round(im.height * W / H)
    left = (im.width - w) * 2 // 3
    im = im.crop((left, 0, left + w, im.height)).resize((W * 2, H * 2), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=68, optimize=True, progressive=True)
    return f'<image width="{W}" height="{H}" href="data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode()}"/>'


def inventory(c):
    run = data("atlas")
    y = lambda v: 8 + (12 - v) / 66 * (H - 16)

    def line(pairs):
        d = ""
        for i, (step, v) in enumerate(pairs):
            x = f"{step / run['steps'] * W:.1f}"
            d += f"H{x}V{y(v):.1f}" if i else f"M{x} {y(v):.1f}"
        return d + f"H{W}"

    return (
        f'<path stroke="{c["line"]}" d="M0 {y(0):.1f}H{W}"/>'
        f'<path fill="none" stroke="{c["dim"]}" stroke-width="1" d="{line(run["ppo"])}"/>'
        f'<path fill="none" stroke="{c["ink"]}" stroke-width="2" d="{line(run["as_"])}"/>'
    )


# ---- the site's own pictures: icon, link preview ------------------------------------------------

ICON = (0.62, 0.38, 0.80, 0.50, 0.30, 0.68)  # six lanes, and where each one ends


def icon(side):
    """six lanes of a tile: black while it runs, green while it waits"""
    im = Image.new("RGB", (side * 4, side * 4), "#ffffff")
    d = ImageDraw.Draw(im)
    row = side * 4 / len(ICON)
    gap = row * 0.14
    for i, end in enumerate(ICON):
        y0, y1, x = i * row + gap / 2, (i + 1) * row - gap / 2, end * side * 4
        d.rectangle([0, y0, x - gap / 2, y1], fill="#000000")
        d.rectangle([x + gap / 2, y0, side * 4, y1], fill=THEMES["light"]["out"])
    return im.resize((side, side), Image.LANCZOS)


def icon_svg():
    row = 60 / len(ICON)
    g = row * 0.14
    d = lambda x0, x1: "".join(f"M{x0(e):.1f} {i * row + g / 2:.1f}H{x1(e):.1f}v{row - g:.1f}H{x0(e):.1f}z" for i, e in enumerate(ICON))
    return svg(60, 60, f'<path fill="#fff" d="M0 0h60v60H0z"/><path d="{d(lambda e: 0, lambda e: e * 60 - g / 2)}"/><path fill="{THEMES["light"]["out"]}" d="{d(lambda e: e * 60 + g / 2, lambda e: 60)}"/>')


def pil(face, size):
    buf = io.BytesIO()
    face.font.flavor = None
    face.font.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def preview():
    """the picture a chat or a feed shows next to a link to the site"""
    k, c = 2, THEMES["light"]
    im = Image.new("RGB", (1200 * k, 630 * k), c["paper"])
    d = ImageDraw.Draw(im)
    x0, y0, w, h = 64, 60, 1072, 352
    row, ch = h / len(LANES), w / COLS
    for r, (pull, lane) in enumerate(zip(TILE, LANES)):
        y = y0 + r * row
        ink = c["ink"] if pull["state"] == "landed" else c["dim"]
        for m in re.finditer(r"\S+", lane):
            d.rectangle([k * (x0 + m.start() * ch), k * (y + row * 0.2), k * (x0 + (m.end() - 0.25) * ch), k * (y + row * 0.78)], fill=ink)
        if len(lane) < COLS:
            d.rectangle([k * (x0 + (len(lane) + 0.5) * ch), k * y, k * (x0 + w), k * (y + row)], fill=c["out"])
    d.text((k * 61, k * 510), "Alessandro Potenza", font=pil(BOLD, 72 * k), fill=c["ink"], anchor="ls")
    d.text((k * 64, k * 562), "Forward Deployed AI Engineer, BCG X, Milan", font=pil(SANS, 32 * k), fill="#666666", anchor="ls")
    return im.resize((1200, 630), Image.LANCZOS)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for old in OUT.glob("*.svg"):
        old.unlink()
    save("tile", tile)
    save("upstream", timeline)
    framed("ttsem", "ttsem", "14,235 launches, 173 differ from the GPU", launches)
    framed("agentrial", "agentrial", "Pass rates of 7 agent tests, 20 runs each", intervals)
    framed("pvsite", "pvsite", "Where a solar plant may go, in green", province)
    framed("energy", "Energy Forecast IT", "Error removed, one hour ahead", italy)
    framed("landfills", "Landfills", "A 7.5 m heap of waste in a 38 m cell", landfill)
    framed("splatslam", "SplatSLAM", "A room rebuilt from RGB video", room)
    framed("atlas", "atlas-mm", "What two market makers hold", inventory)
    framed("flash-sae", "Flash-SAE", "64 features out of 65,536", features)
    (ROOT / "public/icon.svg").write_text(icon_svg())
    icon(180).save(ROOT / "public/apple-icon.png", optimize=True)
    preview().quantize(64).save(ROOT / "public/preview.png", optimize=True)
    total = sum(f.stat().st_size for f in OUT.glob("*.svg"))
    print(f"{len(list(OUT.glob('*.svg')))} files, {total / 1024:.0f} KB")

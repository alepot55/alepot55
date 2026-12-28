#!/usr/bin/env python3
"""Draw the figures made of long paths as files, so that no page carries them in its HTML.

Run:    python3 scripts/figures/still.py    after a change to viterbo.json, borders.json, zones.json or zone-outlines.json, before list.py
Writes: public/figures/{viterbo,zones}.svg, and the same with -night in the name.
        The `level` of each zone in zones.json, and where its coasts are at that height, too. Needs Pillow.

Their words, labels and keys are HTML, in the component that shows the file. A file cannot read the
colours of the page, so each is written twice, with the values of .day and of .night in app/styles/theme.css.
"""
import json, pathlib, re

from PIL import Image, ImageDraw

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = REPO / "public/figures"
CSS = (REPO / "app/styles/theme.css").read_text()
THEMES = {end: dict(re.findall(r"--([\w-]+): (#\w+);", re.search(rf"\.{name} {{(.*?)}}", CSS, re.S)[1])) for name, end in (("day", ""), ("night", "-night"))}


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


def num(v):
    return f"{v:.1f}".removesuffix(".0")


def write(name, box, draw, extra=""):
    """`draw` gives the marks, from a function that gives the colour of a token"""
    for end, colours in THEMES.items():
        path = OUT / f"{name}{end}.svg"
        path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"{extra}>{draw(colours.__getitem__)}</svg>\n')
        print(path.relative_to(REPO), path.stat().st_size)


def viterbo():
    """grey is the province, green the land that comes through, a quarter of the cells to each shade"""
    m, cut = data("viterbo"), data("borders")

    def draw(c):
        body = f'<clipPath id="land"><path d="{cut["land"]}" clip-rule="evenodd"/></clipPath><path fill="{c("field")}" fill-rule="evenodd" d="{cut["land"]}"/>'
        body += f'<path fill="none" stroke="{c("paper")}" stroke-width=".22" stroke-linejoin="round" d="{cut["towns"]}"/><g clip-path="url(#land)" shape-rendering="crispEdges">'
        body += "".join(f'<path fill="{c(shade)}" d="{d}"/>' for shade, d in zip(("out-1", "out-2", "out", "out-4"), m["kept"]))
        return f'{body}</g><path stroke="{c("ink")}" stroke-width=".4" d="M{num(m["w"] - 17.7)} {m["h"] - 1}h16.67"/>'

    write("viterbo", f"-1 -1 {m['w'] + 2} {m['h'] + 2}", draw)


def level(outline, share, fine=8):
    """the height up to which a zone is green, for that to be `share` of its area, and its coasts in the west and in the east there. It counts dots, `fine` to a unit"""
    rings = [[tuple(float(v) * fine for v in p.split()) for p in ring.split("L")] for ring in re.findall(r"M([^Z]+)Z", outline)]
    left, top = (min(p[i] for ring in rings for p in ring) for i in (0, 1))
    wide, high = (int(max(p[i] for ring in rings for p in ring) - low) + 2 for i, low in ((0, left), (1, top)))
    zone = Image.new("L", (wide, high))
    for ring in rings:
        ImageDraw.Draw(zone).polygon([(x - left, y - top) for x, y in ring], fill=1)
    rows = [zone.crop((0, y, wide, y + 1)).histogram()[1] for y in range(high)]
    green, y = 0, high
    while green < share * sum(rows):
        y -= 1
        green += rows[y]
    west, _, east, _ = zone.crop((0, y, wide, y + 1)).getbbox()
    return [round(v / fine, 1) for v in (top + y, left + west, left + east)]


def zones():
    """each zone is its own gauge: green up to the share of the error removed, with paper between two zones"""
    m, shape = data("zones"), data("zone-outlines")["zones"]
    for z in m["zones"]:
        z["level"], z["west"], z["east"] = level(shape[z["id"]]["d"], 1 - z["model"] / z["day"])
    (REPO / "data/figures/zones.json").write_text(json.dumps(m) + "\n")
    x0, y0, x1, y1 = m["box"]

    def draw(c):
        shapes = body = lines = ""
        for z in m["zones"]:
            i = z["id"]
            l, _, r, b = shape[i]["box"]
            shapes += f'<path id="{i}" d="{shape[i]["d"]}"/><clipPath id="c{i}"><path d="M{l - 2} {z["level"]}H{r + 2}V{b + 2}H{l - 2}z"/></clipPath>'
            body += f'<use href="#{i}" fill="{c("line")}"/><use href="#{i}" clip-path="url(#c{i})" fill="{c("out")}"/>'
            lines += f'<use href="#{i}"/>'
        return f'<defs>{shapes}</defs>{body}<g fill="none" stroke="{c("paper")}" stroke-width="3" stroke-linejoin="round">{lines}</g>'

    write("zones", f"{x0} {y0} {x1 - x0} {y1 - y0}", draw)


OUT.mkdir(exist_ok=True)
viterbo(), zones()

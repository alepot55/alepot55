#!/usr/bin/env python3
"""Draw the figures made of long paths as files, so that no page carries them in its HTML.

Run:    python3 scripts/figures/still.py    after a change to viterbo.json, zones.json or atlas.json
Writes: public/figures/{viterbo,zones,inventory}.svg, and the same with -night in the name, and outlines.svg

Their words, labels and keys are HTML, in the component that shows the file. A file cannot read the
colours of the page, so each is written twice, with the values of .day and of .night in app/styles/theme.css. outlines.svg has the seven
zones without a colour: app/projects/energy-forecast/figures/italy.tsx shows each with <use>, and the page colours it.
"""
import json, pathlib, re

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
    m = data("viterbo")

    def draw(c):
        body = f'<path fill="{c("field")}" d="{m["base"]}"/>'
        body += "".join(f'<path fill="{c(shade)}" d="{d}"/>' for shade, d in zip(("out-1", "out-2", "out", "out-4"), m["kept"]))
        return f'{body}<path stroke="{c("ink")}" stroke-width=".4" d="M{num(m["w"] - 17.7)} {m["h"] - 1}h16.67"/>'

    write("viterbo", f"-1 -1 {m['w'] + 2} {m['h'] + 2}", draw)


def zones():
    """each zone is its own gauge: green up to the share of the error removed"""
    m = data("zones")
    x0, y0, x1, y1 = m["box"]

    def draw(c):
        body = ""
        for z in m["zones"]:
            l, _, r, b = z["box"]
            i = z["id"]
            body += f'<clipPath id="c{i}"><path d="M{l - 2} {z["level"]}H{r + 2}V{b + 2}H{l - 2}z"/></clipPath>'
            body += f'<path fill="{c("line")}" d="{z["d"]}"/><g clip-path="url(#c{i})"><path fill="{c("out")}" d="{z["d"]}"/></g>'
        return body

    write("zones", f"{x0} {y0} {x1 - x0} {y1 - y0}", draw)


def inventory():
    """units held by the two market makers at each step; the component knows the scale of the axis"""
    run, w, h, top, low = data("atlas"), 1000, 420, 12, -54
    y = lambda v: num((top - v) / (top - low) * h)

    def line(pairs):
        d = "".join(f"{'H' if i else 'M'}{num(s / run['steps'] * w)}{'V' if i else ' '}{y(v)}" for i, (s, v) in enumerate(pairs))
        return f"{d}H{w}"

    stroke = 'fill="none" vector-effect="non-scaling-stroke"'

    def draw(c):
        body = f'<path {stroke} stroke="{c("line")}" d="M0 {y(0)}H{w}"/>'
        body += f'<path {stroke} stroke="{c("rest")}" stroke-width="1.25" d="{line(run["ppo"])}"/>'
        return f'{body}<path {stroke} stroke="{c("ink")}" stroke-width="2" d="{line(run["as_"])}"/>'

    write("inventory", f"0 0 {w} {h}", draw, ' preserveAspectRatio="none"')


def outlines():
    m = data("zones")
    path = OUT / "outlines.svg"
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg">{"".join(f"""<path id="{z["id"]}" d="{z["d"]}"/>""" for z in m["zones"])}</svg>\n')
    print(path.relative_to(REPO), path.stat().st_size)


OUT.mkdir(exist_ok=True)
viterbo(), zones(), inventory(), outlines()

#!/usr/bin/env python3
"""Draw the figures made of long paths as files, so that no page carries them in its HTML.

Run:    python3 scripts/figures/still.py    after a change to viterbo.json, zones.json or atlas.json
Writes: public/figures/{viterbo,zones,inventory}.svg

Their words, labels and keys are HTML, in the component that shows the file. The colours are the ones
of app/globals.css: a file cannot read them from the page.
"""
import json, pathlib

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = REPO / "public/figures"
FIELD, LINE, INK, GREEN = "#ededed", "#cfcfcf", "#000", "#00854a"


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


def num(v):
    return f"{v:.1f}".removesuffix(".0")


def write(name, box, body, extra=""):
    path = OUT / f"{name}.svg"
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"{extra}>{body}</svg>\n')
    print(path.relative_to(REPO), path.stat().st_size)


def viterbo():
    """grey is the province, green the land that comes through, a quarter of the cells to each shade"""
    m = data("viterbo")
    shades = ("#9fd0b3", "#5fb084", GREEN, "#00542e")
    body = f'<path fill="{FIELD}" d="{m["base"]}"/>'
    body += "".join(f'<path fill="{c}" d="{d}"/>' for c, d in zip(shades, m["kept"]))
    body += f'<path stroke="{INK}" stroke-width=".4" d="M{num(m["w"] - 17.7)} {m["h"] - 1}h16.67"/>'
    write("viterbo", f"-1 -1 {m['w'] + 2} {m['h'] + 2}", body)


def zones():
    """each zone is its own gauge: green up to the share of the error removed"""
    m = data("zones")
    x0, y0, x1, y1 = m["box"]
    body = ""
    for z in m["zones"]:
        l, _, r, b = z["box"]
        i = z["id"]
        body += f'<clipPath id="c{i}"><path d="M{l - 2} {z["level"]}H{r + 2}V{b + 2}H{l - 2}z"/></clipPath>'
        body += f'<path fill="#dcdcdc" d="{z["d"]}"/><g clip-path="url(#c{i})"><path fill="{GREEN}" d="{z["d"]}"/></g>'
    write("zones", f"{x0} {y0} {x1 - x0} {y1 - y0}", body)


def inventory():
    """units held by the two market makers at each step; the component knows the scale of the axis"""
    run, w, h, top, low = data("atlas"), 1000, 420, 12, -54
    y = lambda v: num((top - v) / (top - low) * h)

    def line(pairs):
        d = "".join(f"{'H' if i else 'M'}{num(s / run['steps'] * w)}{'V' if i else ' '}{y(v)}" for i, (s, v) in enumerate(pairs))
        return f"{d}H{w}"

    stroke = 'fill="none" vector-effect="non-scaling-stroke"'
    body = f'<path {stroke} stroke="{LINE}" d="M0 {y(0)}H{w}"/>'
    body += f'<path {stroke} stroke="#a3a3a3" stroke-width="1.25" d="{line(run["ppo"])}"/>'
    body += f'<path {stroke} stroke="{INK}" stroke-width="2" d="{line(run["as_"])}"/>'
    write("inventory", f"0 0 {w} {h}", body, ' preserveAspectRatio="none"')


OUT.mkdir(exist_ok=True)
viterbo(), zones(), inventory()

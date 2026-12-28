#!/usr/bin/env python3
"""Write the two maps of the first screen, one file each, without colours.

Run:    python3 scripts/figures/list.py    after a change to viterbo.json, borders.json, zones.json or zone-outlines.json
Writes: public/figures/{province,italy}.svg

The page shows a file with <use>, so the colours are the ones of app/styles/theme.css, and components/home/flight.ts reads
the same shapes: the borders to draw them, and the cells to move them. Needs Pillow.
"""
import json, pathlib, re

from PIL import Image, ImageDraw

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = REPO / "public/figures"
# one cell of Italy, in units of zone-outlines.json (a hundredth of a degree of latitude, 1.11 km): 13.3 km
CELL = 12


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


def runs(cells, left, top, side):
    """cells (column, row) as one path, neighbours on a row in one rectangle"""
    d, rest = "", set(cells)
    for x, y in sorted(cells, key=lambda c: (c[1], c[0])):
        if (x, y) not in rest:
            continue
        w = 0
        while (x + w, y) in rest:
            rest.remove((x + w, y))
            w += 1
        d += f"M{left + x * side} {top + y * side}h{w * side}v{side}h-{w * side}z"
    return d


def rings(outline):
    return [[tuple(map(float, p.split())) for p in ring.split("L")] for ring in re.findall(r"M([^Z]+)Z", outline)]


def short(outline):
    """each point from the one before it: a third of the bytes"""
    d = ""
    for ring in rings(outline):
        at = [(round(x * 10), round(y * 10)) for x, y in ring]
        steps = [f"{(x - u) / 10:g} {(y - v) / 10:g}" for (u, v), (x, y) in zip(at, at[1:])]
        d += f"M{ring[0][0]:g} {ring[0][1]:g}l{' '.join(steps)}Z".replace(" -", "-")
    return re.sub(r"(?<!\d)0\.", ".", d)


def write(name, box, parts):
    path = OUT / f"{name}.svg"
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, box))}">{"".join(parts)}</svg>\n')
    print(path.relative_to(REPO), path.stat().st_size)


def province():
    """the cells as they were counted, and everything outside the land as one shape that goes over them: it cuts them on the border and on the lakes"""
    m, cut = data("viterbo"), data("borders")
    w, h = m["w"], m["h"]
    # the ground ends inside the sheet, where the paper around the land covers its edge
    parts = {"ground": f"M.2 1H{w - .2:g}V{h - .2:g}H.2z", "sea": f"M-1-1H{w + 1}V{h + 1}H-1Z{cut['land']}", "towns": cut["towns"], **{f"kept{i + 1}": d for i, d in enumerate(m["kept"])}}
    write("province", (0, 0, w, h), [f'<path id="{i}" d="{d}"/>' for i, d in parts.items()])


def italy():
    """each zone is a gauge, green from the bottom up to its level: its outline, and the green as the cells that build it in flight"""
    m, shapes = data("zones"), data("zone-outlines")["zones"]
    x0, y0, x1, y1 = m["box"]
    cols, rows = -((x0 - x1) // CELL), -((y0 - y1) // CELL)
    owner = {}
    for z in m["zones"]:
        big = Image.new("L", (cols * CELL, rows * CELL))
        for ring in rings(shapes[z["id"]]["d"]):
            ImageDraw.Draw(big).polygon([(x - x0, y - y0) for x, y in ring], fill=255)
        small = big.resize((cols, rows), Image.BOX)
        for y in range(rows):
            for x in range(cols):
                share = small.getpixel((x, y)) / 255
                if share > owner.get((x, y), (0, ""))[0]:
                    owner[x, y] = share, z["id"]
    level = {z["id"]: z["level"] for z in m["zones"]}
    green = [(x, y) for (x, y), (share, i) in owner.items() if share >= 0.45 and y0 + (y + 0.5) * CELL > level[i]]
    print(len(green), "green cells")
    zones = [f'<path id="{i}" data-level="{level[i]}" d="{short(shapes[i]["d"])}"/>' for i in level]
    write("italy", (x0, y0, x1 - x0, y1 - y0), [f'<path id="on" d="{runs(green, x0, y0, CELL)}"/>', *zones])


province(), italy()

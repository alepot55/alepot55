#!/usr/bin/env python3
"""Draw the two maps of the list on the first screen as cells, one file each, without colours.

Run:    python3 scripts/figures/list.py    after a change to viterbo.json, zones.json or zone-outlines.json
Writes: public/figures/{province,italy}.svg

The page shows a file with <use>, so the colours are the ones of app/styles/theme.css, and
components/home/flight.ts reads the same cells to move them. Needs Pillow.
"""
import json, pathlib, re

from PIL import Image, ImageDraw

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = REPO / "public/figures"
# one cell of Italy, in units of zone-outlines.json (a hundredth of a degree of latitude, 1.11 km): 13.9 km
CELL = 12.5


def data(name):
    return json.loads((REPO / f"data/figures/{name}.json").read_text())


def runs(cells):
    """cells (x, y) as one path, neighbours on a row in one rectangle"""
    d, left = "", set(cells)
    for x, y in sorted(cells, key=lambda c: (c[1], c[0])):
        if (x, y) not in left:
            continue
        w = 0
        while (x + w, y) in left:
            left.remove((x + w, y))
            w += 1
        d += f"M{x} {y}h{w}v1h-{w}z"
    return d


def write(name, w, h, parts):
    body = "".join(f'<path id="{i}" d="{d}"/>' for i, d in parts.items())
    path = OUT / f"{name}.svg"
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>\n')
    print(path.relative_to(REPO), path.stat().st_size)


def province():
    m = data("viterbo")
    write("province", m["w"], m["h"], {"base": m["base"], **{f"kept{i + 1}": d for i, d in enumerate(m["kept"])}})


def italy():
    """each zone is a gauge: from the bottom up, the share of its cells in sight equal to the error removed"""
    m, shapes, scale = data("zones"), data("zone-outlines")["zones"], 8
    x0, y0, x1, y1 = m["box"]
    cols, rows = int((x1 - x0) / CELL) + 1, int((y1 - y0) / CELL) + 1
    owner = {}
    for z in m["zones"]:
        big = Image.new("L", (int(cols * scale), int(rows * scale)))
        draw = ImageDraw.Draw(big)
        for ring in re.findall(r"M([^Z]+)Z", shapes[z["id"]]["d"]):
            points = [tuple(float(v) for v in p.split()) for p in ring.split("L")]
            draw.polygon([((x - x0) / CELL * scale, (y - y0) / CELL * scale) for x, y in points], fill=255)
        small = big.resize((cols, rows), Image.BOX)
        for y in range(rows):
            for x in range(cols):
                share = small.getpixel((x, y)) / 255
                if share > owner.get((x, y), (0, ""))[0]:
                    owner[x, y] = (share, z["id"])
    # one empty cell where two zones meet, or the grey of one and the green of the next would be stripes across the country
    land = {c: i for c, (share, i) in owner.items() if share >= 0.45}
    meets = lambda c: any(land.get((c[0] + dx, c[1] + dy), land[c]) != land[c] for dx, dy in ((1, 0), (0, 1), (1, 1), (-1, 1)))
    on, off = [], []
    for z in m["zones"]:
        cells = sorted((c for c, i in land.items() if i == z["id"] and not meets(c)), key=lambda c: (-c[1], c[0]))
        n = round((1 - z["model"] / z["day"]) * len(cells))
        on += cells[:n]
        off += cells[n:]
        print(z["name"], len(cells), "cells,", n, "green")
    print(len(on), "green", len(off), "grey", cols, "x", rows)
    write("italy", cols, rows, {"off": runs(off), "on": runs(on)})


province(), italy()

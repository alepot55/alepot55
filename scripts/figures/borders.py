#!/usr/bin/env python3
"""Fetch the borders that the maps are cut with, and write them in the units of each map.

Run:    python3 scripts/figures/borders.py    only if a border changes, then still.py and list.py
Writes: data/figures/borders.json, the province of Viterbo without its lakes, and the lines between its towns, in cells of viterbo.json
        data/figures/zone-outlines.json, the seven bidding zones, in hundredths of a degree of latitude

Towns, province and regions: ISTAT, 1 January 2026, CC BY 4.0, from github.com/openpolis/geojson-italy. Lakes: OpenStreetMap
contributors, ODbL. Needs shapely and pyproj.
"""
import json, math, pathlib, re, time, urllib.parse, urllib.request

import numpy as np
from pyproj import Transformer
from shapely import transform
from shapely.geometry import Polygon, shape
from shapely.ops import linemerge, unary_union

DATA = pathlib.Path(__file__).resolve().parents[2] / "data/figures"
ISTAT = "https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson/limits"
OSM = "https://nominatim.openstreetmap.org/search?format=json&polygon_geojson=1&limit=1&countrycodes=it&q="
LAKES = ["Lago di Bolsena", "Lago di Vico", "Lago di Mezzano"]
# the north west corner of the grid of viterbo.json and the side of a cell, in metres of EPSG:7794: scripts/figures/towns.py
WEST, NORTH, CELL = 6954600, 4738200, 600
# the bidding zones in force since 2021, by the code of their regions
ZONES = {"NORD": (1, 2, 3, 4, 5, 6, 7, 8), "CNOR": (9, 11), "CSUD": (10, 12, 13, 15), "SUD": (14, 16, 17), "CALA": (18,), "SICI": (19,), "SARD": (20,)}


def ask(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "map-borders/1.0"}), timeout=60) as r:
        return json.load(r)


def path(g, least, line):
    """a shape as one path, each ring or line written by `line`. `least` is the smallest area, or length, that can still be seen"""
    d = ""
    for p in sorted(getattr(g, "geoms", [g]), key=lambda p: -p.length):
        if p.geom_type == "LineString":
            d += line(p.coords) if p.length >= least else ""
        elif p.area >= least:
            d += line(p.exterior.coords[:-1]) + "Z" + "".join(line(h.coords[:-1]) + "Z" for h in p.interiors if h.envelope.area >= least)
    return d


def absolute(points):
    return "M" + "L".join(f"{round(x, 1):g} {round(y, 1):g}" for x, y in points)


def relative(points):
    """each point from the one before it, in hundredths: a third of the bytes on the way to a phone"""
    at = [(round(x * 100), round(y * 100)) for x, y in points]
    step = [(x - u, y - v) for (u, v), (x, y) in zip(at, at[1:])]
    short = lambda v: re.sub(r"^(-?)0\.", r"\1.", f"{v / 100:g}")
    pair = lambda x, y: short(x) + ("" if y < 0 else " ") + short(y)
    return "M" + pair(*at[0]) + "l" + " ".join(pair(*s) for s in step if s != (0, 0)).replace(" -", "-")


def viterbo():
    to = Transformer.from_crs(4326, 7794, always_xy=True).transform

    def cell(c):
        x, y = to(c[:, 0], c[:, 1])
        return np.column_stack([(x - WEST) / CELL, (NORTH - y) / CELL])

    cells = lambda geometry: transform(shape(geometry), cell)

    towns = [cells(f["geometry"]) for f in ask(f"{ISTAT}_P_56_municipalities.geojson")["features"]]
    lakes = []
    for name in LAKES:
        # without its islands: the largest is less than a cell
        lakes.append(Polygon(max(getattr(lake := cells(ask(OSM + urllib.parse.quote(name))[0]["geojson"]), "geoms", [lake]), key=lambda p: p.area).exterior))
        time.sleep(1.1)  # what the service asks for
    # the towns touch to a few centimetres: closed, or the province would have cracks
    province = unary_union([t.buffer(0.004) for t in towns]).buffer(-0.004)
    land = province.difference(unary_union(lakes)).simplify(0.03)
    # the lines between two towns, without the ones that are the border already, and none across a lake
    between = unary_union([t.boundary for t in towns]).difference(province.boundary.buffer(0.03)).intersection(land.buffer(-0.02))
    lines = linemerge(between).simplify(0.08)
    out = {
        "source": "The province of Viterbo without its lakes, and the lines between its towns, in cells of viterbo.json from its north west corner. Towns: ISTAT, 1 January 2026, CC BY 4.0, from openpolis/geojson-italy. Lakes: OpenStreetMap contributors, ODbL.",
        "land": path(land, 0.02, relative),
        "towns": path(lines, 0.4, relative),
    }
    (DATA / "borders.json").write_text(json.dumps(out) + "\n")
    print("borders.json", len(towns), "towns, land", len(out["land"]), "lines", len(out["towns"]), "bounds", [round(v, 2) for v in land.bounds])


def italy():
    # as tall as it is wide in the middle of the country, 42 degrees north
    wide = 100 * math.cos(math.radians(42))
    unit = lambda c: np.column_stack([(c[:, 0] - 6.5) * wide, (47.22 - c[:, 1]) * 100])
    regions = {f["properties"]["reg_istat_code_num"]: shape(f["geometry"]) for f in ask(f"{ISTAT}_IT_regions.geojson")["features"]}
    zones = {}
    for zone, codes in ZONES.items():
        g = unary_union([regions[c].buffer(0.0005) for c in codes]).buffer(-0.0005)
        # the islands far from Sicily would make the rest of the country small, and the near ones are dots
        g = transform(max(g.geoms, key=lambda p: p.area) if zone == "SICI" else g, unit).simplify(0.5)
        d = path(g, 6, absolute)
        zones[zone] = {"box": [round(v, 1) for v in g.bounds], "d": d}
        print(zone, zones[zone]["box"], len(d))
    source = "Zone outlines: regions of ISTAT, 1 January 2026, CC BY 4.0, from openpolis/geojson-italy, grouped into the seven bidding zones in force since 2021."
    (DATA / "zone-outlines.json").write_text(json.dumps({"source": source, "zones": zones}) + "\n")


viterbo(), italy()

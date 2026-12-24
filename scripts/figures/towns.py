#!/usr/bin/env python3
"""Put a few towns on the public map of Viterbo, for the assistant to try on the page of pvsite.

Run:    python3 scripts/figures/towns.py    after a change to TOWNS
Writes: data/figures/towns.json

The positions are the coordinate locations (P625) of the municipalities on Wikidata, CC0, by item. The corner of the grid is not
in viterbo.json: it is where the cells agree best with the public boundary of the province, to 200 metres, a third of a cell.
"""
import json, math, pathlib

REPO = pathlib.Path(__file__).resolve().parents[2]
# item on Wikidata, longitude, latitude
TOWNS = {
    "Viterbo": ("Q13395", 12.104167, 42.418611),
    "Tarquinia": ("Q179999", 11.756111, 42.249167),
    "Orte": ("Q176180", 12.386111, 42.460278),
}
# the north west corner of the grid and the side of a cell, in metres of EPSG:7794
WEST, NORTH, CELL = 6954600, 4738200, 600


def metres(lon, lat):
    """EPSG:7794, a transverse Mercator on GRS80: meridian 12, scale 0.9985, false easting 7,000,000 (Krueger's series)"""
    a, f = 6378137.0, 1 / 298.257222101
    n = f / (2 - f)
    radius = 0.9985 * a / (1 + n) * (1 + n**2 / 4 + n**4 / 64)
    series = (n / 2 - 2 * n**2 / 3 + 5 * n**3 / 16, 13 * n**2 / 48 - 3 * n**3 / 5, 61 * n**3 / 240)
    p, l, e = math.radians(lat), math.radians(lon - 12), 2 * math.sqrt(n) / (1 + n)
    t = math.sinh(math.atanh(math.sin(p)) - e * math.atanh(e * math.sin(p)))
    xi, eta = math.atan2(t, math.cos(l)), math.atanh(math.sin(l) / math.sqrt(1 + t * t))
    x = eta + sum(s * math.cos(2 * j * xi) * math.sinh(2 * j * eta) for j, s in enumerate(series, 1))
    y = xi + sum(s * math.sin(2 * j * xi) * math.cosh(2 * j * eta) for j, s in enumerate(series, 1))
    return 7e6 + radius * x, radius * y


towns = {}
for name, (item, lon, lat) in TOWNS.items():
    x, y = metres(lon, lat)
    towns[name] = [round((x - WEST) / CELL, 1), round((NORTH - y) / CELL, 1)]
    print(name, item, towns[name])
source = "Coordinate location (P625) on Wikidata, CC0, in cells of viterbo.json from its north west corner: scripts/figures/towns.py."
(REPO / "data/figures/towns.json").write_text(json.dumps({"source": source, "towns": towns}) + "\n")

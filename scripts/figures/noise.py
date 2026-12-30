#!/usr/bin/env python3
"""How far a score moves between two runs of the same agent: the chance of each difference, for the page of agentrial.

Run:    python3 scripts/figures/noise.py passes.csv    examples/noise_floor/passes.csv of github.com/alepot55/agentrial
Writes: data/figures/noise.json, for 1 and for 2 trials per task the chance, in millionths, of each number of tasks won or lost

The file says how many of its 5 trials each of 67 systems passed on each of the 89 tasks of Terminal-Bench 2.0 (public leaderboard,
Apache 2.0). Two runs take different trials of the 5, so nothing changes between them. The chances are exact, and the 67 count the same.
"""
import csv, json, pathlib, sys
from math import comb

import numpy as np

OUT = pathlib.Path(__file__).resolve().parents[2] / "data/figures/noise.json"
OF = 5


def between(passed, k):
    """the chance of each difference in the passes of one task, from -k to k, between two runs of k trials out of the same 5"""
    chance = np.zeros(2 * k + 1)
    ways = comb(OF, k) * comb(OF - k, k)
    for a in range(k + 1):
        for b in range(k + 1):
            # comb is 0 where there are not enough passes, or not enough failures, left
            left, fails = passed - a, OF - passed - (k - a)
            if left >= 0 and fails >= 0:
                chance[b - a + k] += comb(passed, a) * comb(OF - passed, k - a) * comb(left, b) * comb(fails, k - b) / ways
    return chance


rows = list(csv.reader(open(sys.argv[1], newline="")))[1:]
systems = np.array([[int(n) for n in row[1:]] for row in rows]).T
of = {}
for k in (1, 2):
    table = [between(p, k) for p in range(OF + 1)]
    total = np.zeros(2 * k * len(rows) + 1)
    for system in systems:
        chance = np.ones(1)
        for passed in system:
            chance = np.convolve(chance, table[passed])
        total += chance / len(systems)
    assert abs(total.sum() - 1) < 1e-9 and np.allclose(total, total[::-1])
    centre = k * len(rows)
    # the two sides are the same: from no difference up
    side = [round(float(c) * 1e6) for c in total[centre:]]
    of[k] = side[: max(i for i, c in enumerate(side) if c) + 1]
OUT.write_text(json.dumps({"systems": len(systems), "tasks": len(rows), "chance": of}, separators=(",", ":")) + "\n")
for k, side in of.items():
    print(k, "trials:", {p: round(sum(c for i, c in enumerate(side) if i / k / len(rows) * 100 >= p - 1e-9) / 1e4, 1) for p in (1, 2, 3, 5, 10)}, len(side))

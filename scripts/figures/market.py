"""Writes data/figures/market.json from a checkout of https://github.com/alepot55/atlas-mm with the package installed.

    python3 scripts/figures/market.py PATH/TO/atlas-mm

`want`: what the best policy wants when it holds nothing and has no orders, a row for each number of lots waiting to buy (from 1), a
column for each number of lots waiting to sell. 0 no order, 1 only to buy, 2 only to sell, 3 both. `daily` and `fixed`: its profit added up
at the end of each recorded day, in ticks, measured again every day and measured once. `scores`: ticks per hour, `rebates`: the same for
each rebate in ticks.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from atlas_mm.market.exact import ASK, BID, BOTH, NOTHING, Model
from atlas_mm.market.kernel import Kernel
from atlas_mm.study import BASE

REPO = Path(sys.argv[1])
read = lambda name: json.loads((REPO / "results" / f"{name}.json").read_text())  # noqa: E731
hour = lambda per_second: round(per_second * 3600, 1) + 0.0  # noqa: E731

model = Model(Kernel.load(), BASE)
policy = np.load(REPO / "results" / "best.npz")["policy"].reshape(model.shape)
at = model.start[: model.kernel.size]
want = policy[0, BASE.max_held][np.ix_(at, at)]
code = {NOTHING: 0, BID: 1, ASK: 2, BOTH: 3}

rows = [r for month in ("october", "november") for r in read(f"daily-{month}")]
total = lambda name: [round(float(v), 1) for v in np.cumsum([r[name]["profit"] for r in rows])]  # noqa: E731
rules, fees = read("rules"), {-r["maker_fee"]: r for r in read("fees")}
assert all(abs(hour(r["score"])) < 0.05 for r in read("learn"))

out = {
    "source": "alepot55/atlas-mm at " + subprocess.check_output(["git", "-C", str(REPO), "rev-parse", "--short", "HEAD"], text=True).strip(),
    "want": [[code[int(v)] for v in row] for row in want],
    "days": [r["day"] for r in rows],
    "daily": total("daily"),
    "fixed": total("fixed"),
    "scores": {"best": hour(fees[0.3]["score"]), "ppo": 0.0, "formula": hour(rules["inventory 1"]["score"]), "always": hour(rules["always"]["score"])},
    "rebates": [[abs(r), hour(fees[r]["score"])] for r in sorted(fees)],
}
Path(__file__).resolve().parents[2].joinpath("data/figures/market.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")

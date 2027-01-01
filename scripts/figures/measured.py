"""Writes data/figures/tracking.json, artists.json and attention.json from checkouts of SplatSLAM, MGC-GTZAN and flash-reasoning.

    python3 scripts/figures/measured.py PATH/TO/SplatSLAM PATH/TO/MGC-GTZAN PATH/TO/flash-reasoning

tracking.json: how far off the camera is on the five videos of TUM RGB-D, in centimetres: the mean of five runs for SplatSLAM, the numbers
of the papers for the others. artists.json: the same network with three ways to split the clips, and six pretrained models on 290 clips by
artists kept out of the training, in percent. attention.json: microseconds for one attention step on an H100, for a prompt of 2,048 tokens and
branches with 64 of their own, and how many times as fast as FastTree over every tree and GPU.
"""

import json
import sys
from pathlib import Path
from statistics import mean

splat, genres, flash = map(Path, sys.argv[1:4])
read = lambda path: json.loads(path.read_text())  # noqa: E731
DATA = Path(__file__).resolve().parents[2] / "data/figures"


def write(name, data):
    (DATA / name).write_text(json.dumps(data, separators=(",", ":")) + "\n")


published, runs = read(splat / "benchmarks/published.json"), read(splat / "benchmarks/repeats.json")
whole = [m for m in published["methods"] if None not in m["ate"]]
systems = [{"name": m["name"], "gaussians": m["map"] == "Gaussians", "error": round(mean(m["ate"]), 2)} for m in whole]
systems.append({"name": "SplatSLAM", "gaussians": True, "error": round(mean(mean(runs[s]) for s in published["sequences"]), 2)})
write("tracking.json", {"systems": sorted(systems, key=lambda s: s["error"])})

NAMES = {"flamingo": "Audio Flamingo 3", "mulan": "MuQ-MuLan", "music-flamingo": "Music Flamingo", "muq": "MuQ", "clap": "CLAP", "mert": "MERT"}
percent = lambda share: round(share * 100, 1)  # noqa: E731
leak, test = read(genres / "results/leak.json"), read(genres / "results/test.json")["models"]
models = [{"name": name, "right": percent(test[key]["train"]["accuracy"])} for key, name in NAMES.items()]
write("artists.json", {
    "clip": percent(leak["pieces"]["pieces"]["accuracy"]),
    "song": percent(leak["songs"]["pieces"]["accuracy"]),
    "artist": percent(leak["artists"]["pieces"]["accuracy"]),
    "models": sorted(models, key=lambda m: -m["right"]),
})

WHO = {"own": ["ours"], "fasttree": ["fasttree"], "cascade": ["cascade"], "alone": ["flashinfer", "flashinfer_tc"]}  # of the two, the faster
results = {gpu: read(flash / f"benchmarks/results/{gpu}.json")["rows"] for gpu in ("h100", "a100", "a10")}
times = [r["ms"] for rows in results.values() for r in rows if "fasttree" in r["ms"]]
steps = [r for r in results["h100"] if r["tree"] == f"1 x 2048 + {r['branches']} x 64"]
ratios = [ms["fasttree"] / ms["ours"] for ms in times]
write("attention.json", {
    "steps": [{"branches": r["branches"], **{who: round(min(r["ms"][k] for k in keys) * 1000) for who, keys in WHO.items()}} for r in steps],
    "fasttree": {"cases": len(ratios), "from": round(min(ratios), 2), "to": round(max(ratios), 2)},
})

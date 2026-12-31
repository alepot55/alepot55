"""Writes data/figures/tracking.json and artists.json from checkouts of SplatSLAM and MGC-GTZAN.

    python3 scripts/figures/measured.py PATH/TO/SplatSLAM PATH/TO/MGC-GTZAN

tracking.json: how far off the camera is on the five videos of TUM RGB-D, in centimetres: the mean of five runs for SplatSLAM, the numbers
of the papers for the others. artists.json: the same network with three ways to split the clips, and six pretrained models on 290 clips by
artists kept out of the training, in percent.
"""

import json
import sys
from pathlib import Path
from statistics import mean

splat, genres = map(Path, sys.argv[1:3])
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

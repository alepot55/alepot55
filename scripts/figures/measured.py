"""Writes data/figures/tracking.json, artists.json, attention.json, training.json and lanes.json from checkouts of six repositories.

    python3 scripts/figures/measured.py PATH/TO/SplatSLAM PATH/TO/MGC-GTZAN PATH/TO/flash-reasoning \\
        PATH/TO/flash-sae PATH/TO/abstraction-regret PATH/TO/triton-perlane-retire

tracking.json: how far off the camera is on the five videos of TUM RGB-D, in centimetres: the mean of five runs for SplatSLAM, the numbers
of the papers for the others. artists.json: the same network with three ways to split the clips, and six pretrained models on 290 clips by
artists kept out of the training, in percent. attention.json: microseconds for one attention step on an H100, for a prompt of 2,048 tokens and
branches with 64 of their own, and how many times as fast as FastTree over every tree and GPU.
training.json: the share of 20 million activations of Qwen3 1.7B that a TopK autoencoder fails to explain, after so many seconds of training
on an A100, in four libraries; milliseconds and gigabytes of one step at three sizes; and how many times as fast as the quickest of the other
three Flash-SAE is over every size and kind.
lanes.json: the time of the Triton automata relative to CUDA, 2,048 texts, 32 and 64 states, as they were written for the paper and after it, and
of 8 kernels with and without the compiler pass, each with its best tile, on two GPUs.
"""

import csv
import json
import sys
from pathlib import Path
from statistics import mean

splat, genres, flash, sae, regret, retire = map(Path, sys.argv[1:7])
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

LIBRARIES = ["flash-sae", "dictionary_learning", "sparsify", "SAELens"]
lines = lambda name: [json.loads(line) for line in (sae / "benchmarks/results" / name).read_text().splitlines()]  # noqa: E731
curves, steps = lines("quality-topk.jsonl"), [r for r in lines("step.jsonl") if r.get("ms")]
cases = {(r["d_model"], r["n_features"], r["variant"]) for r in steps}
took = lambda case: {r["library"]: r for r in steps if (r["d_model"], r["n_features"], r["variant"]) == case}  # noqa: E731
ratios = [min(r["ms"] for name, r in took(c).items() if name != "flash-sae") / took(c)["flash-sae"]["ms"] for c in cases]
write("training.json", {
    "curves": {name: [[round(r["seconds"], 1), round(r["fvu"], 5)] for r in curves if r["library"] == name] for name in LIBRARIES},
    "steps": [
        {"width": width, "features": features, "ms": {name: round(took((width, features, "topk"))[name]["ms"]) for name in LIBRARIES},
         "gb": {name: round(took((width, features, "topk"))[name]["memory_gb"], 1) for name in LIBRARIES}}
        for width, features in [(768, 24576), (2304, 65536), (4096, 131072)]
    ],
    "fastest": {"cases": len(ratios), "from": round(min(ratios), 1), "to": round(max(ratios), 1)},
})


def automata(gpu, algorithm, version, texts="2048"):
    rows = csv.DictReader((regret / f"docs/after-the-paper/{gpu}.csv").open())
    times = [float(r["times_cuda"]) for r in rows if (r["kind"], r["algorithm"], r["version"], r["n_strings"]) == ("nfa", algorithm, version, texts)]
    return [round(min(times), 1), round(max(times), 1)]


def kernels(gpu):
    best = {}
    for r in read(retire / f"bench/results/{gpu}.json")["rows"]:
        key = r["kernel"], r["version"]
        best[key] = min(r["us"], best.get(key, r["us"]))
    return [{"name": k, "before": round(best[k, "triton"] / best[k, "cuda"], 2), "after": round(best[k, "pass"] / best[k, "cuda"], 2),
             "faster": round(best[k, "triton"] / best[k, "pass"], 2)} for k, version in best if version == "triton"]


WAYS = ["paper", "1warp", "lanes", "lanes_retire"]
faster = [automata(gpu, "worklist", "lanes", texts) for gpu in ("l4", "a100") for texts in ("2048", "16384")]
write("lanes.json", {
    "automata": {gpu: {way: automata(gpu, "scan", way) for way in WAYS} for gpu in ("l4", "a100")},
    "worklist": [min(r[0] for r in faster), max(r[1] for r in faster)],
    "kernels": {gpu: kernels(gpu) for gpu in ("l4", "a100")},
})

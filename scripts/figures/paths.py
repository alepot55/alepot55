#!/usr/bin/env python3
"""The path of the camera around a room, as it was and as RGBD-3DGS-SLAM finds it, for the page of SplatSLAM.

Run:    python3 scripts/figures/paths.py REPO TRUTH WITHOUT WITH
        REPO     a clone of github.com/jagennath-hari/RGBD-3DGS-SLAM, whose own code aligns the paths and measures the error
        TRUTH    rgbd_dataset_freiburg1_room-groundtruth.txt, from the TUM RGB-D dataset (CC BY 4.0)
        WITHOUT  NAME of a run without --revisit: NAME.metrics.json and NAME.jsonl.gz
        WITH     the same for a run with it
Writes: data/figures/camera-paths.json, one frame in 4: tenths of a second, places from above in millimetres, and how far apart the two are there, in centimetres

Every frame of the sequence fr1-room, --motion-prior orb-xfeat, a Tesla T4: docs/revisits.md there has the settings and the three runs of
each. The two drawn are the middle ones, 25.2 and 14.3 centimetres.
"""
import gzip, json, pathlib, sys, tempfile

import numpy as np

repo, truth, *runs = sys.argv[1:]
sys.path.insert(0, repo)
from evaluation.trajectory import align, evaluate, load_run, match_reference

OUT = pathlib.Path(__file__).resolve().parents[2] / "data/figures/camera-paths.json"
EVERY = 4
# from above: x to the right, y up the page
above = lambda places: np.rint(places[::EVERY, :2] * [1000, -1000]).astype(int).ravel().tolist()
data = {}
for name, run in zip(("without", "with"), runs, strict=True):
    with tempfile.TemporaryDirectory() as folder:
        pathlib.Path(folder, "metrics.json").write_bytes(pathlib.Path(run + ".metrics.json").read_bytes())
        pathlib.Path(folder, "trajectory.jsonl").write_bytes(gzip.open(run + ".jsonl.gz").read())
        _, times, poses = load_run(folder, final=True)
        error = evaluate(folder, truth, final=True)[0]["ate_m"]["rmse"]
    keep, reference, *_ = match_reference(truth, times, 0.1)
    was, found = reference[:, :3, 3], align(poses[keep], reference)[:, :3, 3]
    assert abs(np.sqrt(((found - was) ** 2).sum(1).mean()) - error) < 1e-6
    # the drawing is flat, so its distance leaves out the height, which the error of the run counts
    off = np.linalg.norm((found - was)[:, :2], axis=1)
    data |= {"at": np.rint((times[keep] - times[0])[::EVERY] * 10).astype(int).tolist(), "truth": above(was)}
    data[name] = {"path": above(found), "off": np.rint(off[::EVERY] * 100).astype(int).tolist(), "error": round(100 * error, 1)}
    print(name, f"{100 * error:.1f} cm, from above {100 * np.sqrt((off**2).mean()):.1f} and at most {100 * off.max():.0f}, {len(was)} frames")
OUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")

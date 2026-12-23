#!/usr/bin/env python3
"""Run the program of PyTorch issue 197829 and keep a corner of what it returns: data/figures/shift.json.

  python3 -m venv /tmp/shift
  /tmp/shift/bin/pip install --index-url https://download.pytorch.org/whl/cpu torch==2.14.0 numpy
  /tmp/shift/bin/python scripts/figures/shift.py

It needs torch 2.14.0, the last release with the fault, and a C++ compiler: from 2.15.0 the compiled program
is right and the script stops. The tensor is the one of the issue, 1,024 x 2,048 numbers from torch.rand, seed
0, on a CPU. A row of the corner is a hexadecimal number with one bit for each value, set where it is over 0.5.
"""
import json, os, pathlib

os.environ["TORCHINDUCTOR_FX_GRAPH_CACHE"] = "0"
os.environ["OMP_NUM_THREADS"] = "1"  # with more, a few rows where two threads meet come out right, and not always the same
import torch

ROOT = pathlib.Path(__file__).resolve().parents[2]
SHAPE = (1024, 2048)
ROWS, COLS = 40, 96


def shift(x):
    x[1:] = x[:-1].clone()
    return x


def corner(x, rows=ROWS):
    return [f"{int(''.join('1' if v else '0' for v in row), 2):0{COLS // 4}x}" for row in (x[:rows, :COLS] > 0.5).tolist()]


torch.manual_seed(0)
x = torch.rand(*SHAPE)
right = shift(x.clone())
wrong = torch.compile(shift)(x.clone())
count = int((wrong != right).sum())
if not count:
    raise SystemExit(f"torch {torch.__version__} compiles the program right: run this with 2.14.0")

out = {
    "torch": torch.__version__,
    "shape": SHAPE,
    "wrong_values": count,
    "cols": COLS,
    # one row more than the figure draws: without the first it is the tensor before the program
    "right": corner(right, ROWS + 1),
    "wrong": corner(wrong),
}
assert corner(x) == out["right"][1:], "every row takes the row before it"
(ROOT / "data/figures/shift.json").write_text(json.dumps(out, indent=1) + "\n")
print(f"torch {torch.__version__}: {count:,} of {x.numel():,} values differ from Python's, {len(set(out['wrong']))} different row(s) in the corner")

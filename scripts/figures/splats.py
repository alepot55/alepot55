"""Fit flat Gaussians to one frame of the clip, for the figure of the SplatSLAM page.

    python3 scripts/figures/splats.py [fit.npz]      needs torch, numpy and pillow; an hour on 4 cores
    python3 scripts/figures/splats.py --still        only the two pictures, from splats.bin; needs numpy and pillow

The Gaussians are painted in order, each over the ones before. The first 8, 32, 128, 512 and 1,200
are all fitted to the picture together, so the slider of the figure can stop anywhere.
Writes public/media/splats.bin: the colour of the background in 3 bytes, then 11 bytes for each
Gaussian: x and y (u16), two sizes on a logarithmic scale, the angle, the colour, the opacity.
And two pictures: public/media/splats.webp, all 1,200 painted, and public/figures/points.svg, the same 1,200 with
nothing left of each but its centre and its colour.
"""

import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FRAME = ROOT / "public/media/splatslam.webp"
OUT = ROOT / "public/media/splats.bin"

COUNTS = [8, 32, 128, 512, 1200]
STEPS = [300, 300, 350, 350, 420]
SIZE = [0.3, 0.14, 0.06, 0.028, 0.016]  # of a new Gaussian, in heights of the picture
RATE = dict(x=2e-3, y=2e-3, lx=1.2e-2, ly=1.2e-2, th=2e-2, c=3e-2, a=3e-2)
W, H = 192, 109


def fit() -> dict:
    import torch

    torch.manual_seed(0)
    picture = Image.open(FRAME).convert("RGB").resize((W, H), Image.LANCZOS)
    target = (torch.tensor(np.asarray(picture), dtype=torch.float32) / 255).reshape(-1, 3)
    yy, xx = torch.meshgrid((torch.arange(H) + 0.5) / H, (torch.arange(W) + 0.5) / H, indexing="ij")
    X, Y = xx.reshape(-1), yy.reshape(-1)
    background = target.mean(0)

    def render(p, counts):
        dx, dy = X[None] - p["x"][:, None], Y[None] - p["y"][:, None]
        cos, sin = torch.cos(p["th"])[:, None], torch.sin(p["th"])[:, None]
        u = (cos * dx + sin * dy) * torch.exp(-p["lx"])[:, None]
        v = (-sin * dx + cos * dy) * torch.exp(-p["ly"])[:, None]
        r = u * u + v * v
        alpha = (torch.sigmoid(p["a"])[:, None] * torch.exp(-0.5 * r) * (r < 9)).clamp(max=0.995)
        light = torch.cumsum(torch.log1p(-alpha), 0)
        weight = alpha * torch.exp(-light)
        colour = torch.sigmoid(p["c"])
        return [torch.exp(light[n - 1])[:, None] * (background + weight[:n].T @ colour[:n]) for n in counts]

    p, have = None, 0
    for stage, n in enumerate(COUNTS):
        # new Gaussians start where the picture is still wrong
        with torch.no_grad():
            error = ((render(p, [have])[0] - target) ** 2).sum(1) + 1e-5 if p else torch.ones(W * H)
        m = n - have
        k = np.random.default_rng(m).choice(W * H, m, replace=False, p=(error / error.sum()).numpy())
        c = target[k].clamp(0.02, 0.98)
        size = torch.full((m,), float(np.log(SIZE[stage])))
        new = dict(x=X[k].clone(), y=Y[k].clone(), lx=size, ly=size.clone(), th=torch.rand(m) * 3.14, c=torch.log(c / (1 - c)), a=torch.full((m,), 1.5))
        p = {key: (torch.cat([p[key].detach(), new[key]]) if p else new[key]).requires_grad_() for key in new}
        optimiser = torch.optim.Adam([{"params": [p[key]], "lr": RATE[key]} for key in p])
        for i in range(STEPS[stage]):
            for group, key in zip(optimiser.param_groups, p):
                group["lr"] = RATE[key] * (1 if i < STEPS[stage] * 0.6 else 0.3)
            loss = sum(((r - target) ** 2).mean() + 0.2 * (r - target).abs().mean() for r in render(p, COUNTS[: stage + 1]))
            optimiser.zero_grad()
            loss.backward()
            optimiser.step()
            with torch.no_grad():
                p["lx"].clamp_(-5.6, 0.3)
                p["ly"].clamp_(-5.6, 0.3)
        have = n
        print(n, "Gaussians, loss", round(float(loss), 5), flush=True)
    return dict(bg=background.numpy(), **{key: v.detach().numpy() for key, v in p.items()})


def pack(p) -> bytes:
    unit = lambda v, top: np.clip(np.round(v * top), 0, top).astype(int)
    sigmoid = lambda v: 1 / (1 + np.exp(-v))
    columns = [
        unit((p["x"] + 0.6) / 3, 65535),
        unit((p["y"] + 0.6) / 2.2, 65535),
        unit((p["lx"] + 5.7) / 6, 255),
        unit((p["ly"] + 5.7) / 6, 255),
        np.round((p["th"] % np.pi) / np.pi * 256).astype(int) % 256,
        *unit(sigmoid(p["c"]), 255).T,
        unit(sigmoid(p["a"]), 255),
    ]
    return bytes(unit(p["bg"], 255).tolist()) + b"".join(struct.pack(">HH7B", *map(int, row)) for row in zip(*columns))


def picture(data: bytes, w=960, h=543) -> Image.Image:
    """what app/projects/slam-gaussian-splatting/figures/splats.tsx paints with the slider at the end"""
    out = np.tile(np.frombuffer(data[:3], np.uint8).astype(float), (h, w, 1))
    for x, y, lx, ly, th, r, g, b, a in struct.iter_unpack(">HH7B", data[3:]):
        x, y = (x / 65535 * 3 - 0.6) * h, (y / 65535 * 2.2 - 0.6) * h
        sx, sy = np.exp(lx / 255 * 6 - 5.7) * h, np.exp(ly / 255 * 6 - 5.7) * h
        reach, turn = 3 * max(sx, sy), th / 256 * np.pi
        x0, x1 = np.clip([int(x - reach), int(x + reach) + 2], 0, w)
        y0, y1 = np.clip([int(y - reach), int(y + reach) + 2], 0, h)
        dy, dx = np.mgrid[y0:y1, x0:x1] + 0.5 - np.array([y, x])[:, None, None]
        u, v = (np.cos(turn) * dx + np.sin(turn) * dy) / sx, (np.cos(turn) * dy - np.sin(turn) * dx) / sy
        d = u * u + v * v
        alpha = np.where(d < 9, a / 255 * np.exp(-0.5 * d), 0)[..., None]
        out[y0:y1, x0:x1] += alpha * (np.array([r, g, b]) - out[y0:y1, x0:x1])
    return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8))


def points(data: bytes, w=960, h=543) -> str:
    dots = "".join(
        f'<path stroke="#{r:02x}{g:02x}{b:02x}" d="M{(x / 65535 * 3 - 0.6) * h:.0f} {(y / 65535 * 2.2 - 0.6) * h:.0f}h0"/>'
        for x, y, _, _, _, r, g, b, _ in struct.iter_unpack(">HH7B", data[3:])
    )
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" stroke-width="7" stroke-linecap="round">{dots}</svg>'


if __name__ == "__main__":
    if sys.argv[1:] == ["--still"]:
        data = OUT.read_bytes()
    else:
        data = pack(np.load(sys.argv[1]) if len(sys.argv) > 1 else fit())
        OUT.write_bytes(data)
    picture(data).save(OUT.with_suffix(".webp"), quality=72)
    (ROOT / "public/figures/points.svg").write_text(points(data))
    print(OUT.relative_to(ROOT), (len(data) - 3) // 11, "Gaussians,", len(data), "bytes")

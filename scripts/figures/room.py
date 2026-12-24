"""Rebuild the living room of the clip of SplatSLAM in three dimensions, for the page of the work.

    python3 scripts/figures/room.py WORK [steps]     needs ffmpeg, g++, numpy, scipy, pillow, torch (the CPU is enough) and pycolmap

The file of the map of the thesis is not in its repository. What is left is the clip, public/media/splatslam.mp4, painted from that
map while a camera moves through the room. So this is a second map, fitted to the clip:

  frames   every fourth frame of the second half, 64 in all. There the camera goes along a sofa and sees the room from one end to
           the other. COLMAP does not join the first half to it: too few points are seen from both.
  poses    where the camera was in each, and the first points, from COLMAP.
  fit      Gaussians, moved until their picture is each frame (room.cpp paints them). One frame in eight is left out, and tells
           how well the map paints what it was not fitted to. New ones are put where there are opaque ones already, as in "3D
           Gaussian Splatting as Markov Chain Monte Carlo", 2024.
  pack     the vertical is the one that keeps the camera level.

WORK keeps the frames, the poses and the fit, and a stage that is there is not done again. Writes, in public/media:

  room.bin   how many Gaussians (u32) and how many stops (u32), then as f32 the lowest and the highest x, y, z, the lowest and the
             highest logarithm of a size, the focal length in widths of the picture, and for each stop the direction the camera
             looked in, x, y, z and how far down. Then, for all the Gaussians, x y z (u16), three sizes (u8), the quaternion (i8)
             and red, green, blue, opacity (u8): 17 bytes each. Metres or nearly, x to the right, y down, 0 is the floor.
  room.webp  the first view of the figure, painted from the same map.
"""

import ctypes
import math
import struct
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / "public/media"
FIRST, EVERY = 256, 4  # of the frames of the clip
W, H = 480, 272  # of the pictures it is fitted to. SOFT and W are in room-gl.ts too
SOFT = 0.3  # added to every Gaussian, in pixels squared, so that none is thinner than a pixel
MOST = 36000
START = -0.85  # the direction of the first view, as in room.tsx
ARC = 34  # the frames in which the camera turns once from the television to the sofa


def frames(work: Path) -> Path:
    out = work / "frames"
    if not out.exists():
        out.mkdir(parents=True)
        pick = f"select='gte(n,{FIRST})*not(mod(n,{EVERY}))'"
        subprocess.run(["ffmpeg", "-v", "error", "-i", MEDIA / "splatslam.mp4", "-vf", pick, "-fps_mode", "passthrough", "-q:v", "2", out / "%03d.jpg"], check=True)
    return out


def poses(work: Path):
    import pycolmap as colmap

    out, shots = work / "sfm", frames(work)
    if not (out / "0").exists():
        out.mkdir(exist_ok=True)
        (work / "sfm.db").unlink(missing_ok=True)
        reader = colmap.ImageReaderOptions()
        reader.camera_model = "SIMPLE_PINHOLE"
        reader.default_focal_length_factor = 0.4
        sift = colmap.FeatureExtractionOptions()
        sift.sift.max_num_features, sift.sift.peak_threshold = 3500, 0.004
        colmap.extract_features(work / "sfm.db", shots, camera_mode=colmap.CameraMode.SINGLE, reader_options=reader, extraction_options=sift)
        colmap.match_exhaustive(work / "sfm.db")
        colmap.incremental_mapping(work / "sfm.db", shots, out)
    r = colmap.Reconstruction(out / "0")
    images = sorted((i for i in r.images.values() if i.has_pose), key=lambda i: i.name)
    camera = next(iter(r.cameras.values()))
    looks = np.array([i.cam_from_world().matrix() for i in images], dtype=np.float32)
    seen = [p for p in r.points3D.values() if p.error < 2 and p.track.length() >= 3]
    points = np.array([p.xyz for p in seen], dtype=np.float32), np.array([p.color for p in seen], dtype=np.float32) / 255
    print(f"{len(images)} frames placed, {len(seen)} points, {r.compute_mean_reprojection_error():.2f} pixels off")
    return [i.name for i in images], looks, camera.focal_length / camera.width, points


# ---- a picture from the Gaussians, and its gradient ----------------------------------------------


def painter(work: Path):
    import torch

    source, built = Path(__file__).with_suffix(".cpp"), work / "room.so"
    subprocess.run(["g++", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", source, "-o", built], check=True)
    lib = ctypes.CDLL(str(built))
    at = lambda t: ctypes.cast(t.data_ptr(), ctypes.POINTER(ctypes.c_float))

    class Paint(torch.autograd.Function):
        @staticmethod
        def forward(ctx, g, half, w, h):
            g, half = g.detach().contiguous(), half.contiguous()
            out = torch.empty(h, w, 3)
            lib.paint(at(g), at(half), len(g), w, h, at(out))
            ctx.save_for_backward(g, half)
            ctx.size = w, h
            return out

        @staticmethod
        def backward(ctx, slope):
            g, half = ctx.saved_tensors
            # each with a name, or it is gone before it is read
            slope, back = slope.contiguous(), torch.empty_like(g)
            lib.unpaint(at(g), at(half), len(g), *ctx.size, at(slope), at(back))
            return back, None, None, None

    return Paint.apply


def turned(q):
    """quaternions as matrices"""
    import torch

    w, x, y, z = torch.nn.functional.normalize(q, dim=1).unbind(1)
    rows = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]
    return torch.stack(rows, 1).view(-1, 3, 3)


def render(paint, cloud, look, focal, near, w, h, soft=SOFT):
    import torch

    f = focal * w
    at = cloud["xyz"] @ look[:, :3].T + look[:, 3]
    with torch.no_grad():
        z = at[:, 2].clamp(min=near)
        reach = 3 * (2 * cloud["size"]).exp().sum(1).sqrt() * f / z
        inside = (at[:, 2] > near) & (f * at[:, 0].abs() / z - reach < w / 2) & (f * at[:, 1].abs() / z - reach < h / 2)
        keep = inside.nonzero()[:, 0]
        keep = keep[at[keep, 2].argsort()]
    x, y, z = at[keep].unbind(1)
    x, y = x / z, y / z
    axes = look[:, :3] @ turned(cloud["turn"][keep]) * cloud["size"][keep].exp()[:, None]
    # the same limit as in room-gl.ts: what is beside the eye leans no more than the edge of the picture
    lean = lambda v, side: v.clamp(-0.575 * side / f, 0.575 * side / f)[:, None]
    a = f / z[:, None] * (axes[:, 0] - lean(x, w) * axes[:, 2])
    b = f / z[:, None] * (axes[:, 1] - lean(y, h) * axes[:, 2])
    xx, xy, yy = (a * a).sum(1) + soft, (a * b).sum(1), (b * b).sum(1) + soft
    det = xx * yy - xy * xy
    flat = torch.stack([f * x + w / 2, f * y + h / 2, yy / det, -xy / det, xx / det, cloud["opacity"][keep].sigmoid()], 1)
    return paint(torch.cat([flat, cloud["colour"][keep]], 1), 3 * torch.stack([xx, yy], 1).detach().sqrt(), w, h)


def alike(a, b):
    """SSIM: how alike two pictures are in windows of 11 pixels, 1 when they are the same"""
    import torch
    import torch.nn.functional as F

    k = torch.exp(-((torch.arange(11.0) - 5) ** 2) / 4.5)
    k = k / k.sum()
    a, b = a.permute(2, 0, 1)[None], b.permute(2, 0, 1)[None]
    m = torch.cat([a, b, a * a, b * b, a * b], 1)
    m = F.conv2d(F.conv2d(m, k.view(1, 1, 1, -1).expand(15, 1, 1, 11), padding=(0, 5), groups=15), k.view(1, 1, -1, 1).expand(15, 1, 11, 1), padding=(5, 0), groups=15)
    ma, mb, aa, bb, ab = m.split(3, 1)
    return ((2 * ma * mb + 1e-4) * (2 * (ab - ma * mb) + 9e-4) / ((ma * ma + mb * mb + 1e-4) * (aa - ma * ma + bb - mb * mb + 9e-4))).mean()


# ---- the fit -------------------------------------------------------------------------------------


def fit(work: Path, steps: int) -> dict:
    import torch
    from scipy.spatial import cKDTree

    if (work / "fit.npz").exists():
        return dict(np.load(work / "fit.npz"))
    torch.manual_seed(0)
    names, looks, focal, (xyz, colour) = poses(work)
    looks, xyz = torch.tensor(looks), torch.tensor(xyz)
    eyes = -(looks[:, :, :3].transpose(1, 2) @ looks[:, :, 3:])[:, :, 0]
    extent = float((eyes - eyes.mean(0)).norm(dim=1).max() * 1.1)
    near = 0.03 * extent
    paint = painter(work)

    def pictures(w, h):
        small = (Image.open(frames(work) / n).convert("RGB").resize((w, h), Image.LANCZOS) for n in names)
        return [torch.from_numpy(np.asarray(p).copy()).float() / 255 for p in small]

    apart = torch.tensor(cKDTree(xyz).query(xyz, k=4)[0][:, 1:].mean(1), dtype=torch.float32).clamp(1e-4 * extent, 0.05 * extent)
    n = len(xyz)
    cloud = {"xyz": xyz, "size": apart.log()[:, None].repeat(1, 3), "turn": torch.tensor([[1.0, 0, 0, 0]]).repeat(n, 1), "opacity": torch.zeros(n), "colour": torch.tensor(colour)}
    cloud = {k: v.clone().requires_grad_() for k, v in cloud.items()}
    pace = {"xyz": 1.6e-4 * extent, "size": 5e-3, "turn": 1e-3, "opacity": 5e-2, "colour": 2.5e-3}
    adam = torch.optim.Adam([{"params": [cloud[k]], "lr": pace[k], "name": k} for k in cloud], eps=1e-15)
    # each frame has its own light, which the map of the thesis changes with the direction and this one does not
    tint = torch.zeros(len(names), 3, 4, requires_grad=True)
    light = torch.optim.Adam([tint], lr=5e-4)
    lit = lambda p, t: p + p @ t[:, :3].T + t[:, 3]
    test = [i for i in range(len(names)) if i % 8 == 4]
    train = [i for i in range(len(names)) if i % 8 != 4]

    @torch.no_grad()
    def renew():
        """the ones that cannot be seen go beside the ones that can, and one in twenty is new, up to MOST"""
        o = cloud["opacity"].sigmoid()
        gone, live = (o < 0.005).nonzero()[:, 0], (o >= 0.005).nonzero()[:, 0]
        more = min(MOST, int(len(o) * 1.05) + 1) - len(o)
        source = live[torch.multinomial(o[live], len(gone) + more, replacement=True)]
        to = torch.cat([gone, torch.arange(len(o), len(o) + more)])
        # a copy and its source share the opacity the source had
        times = torch.bincount(source, minlength=len(o))[source]
        share = (1 - (1 - o[source]) ** (1 / (times + 1))).clamp(0.005, 0.995)
        fresh = torch.cat([to, source.unique()])
        for group in adam.param_groups:
            k, old = group["name"], group["params"][0]
            new = torch.cat([old.detach(), torch.zeros(more, *old.shape[1:])])
            new[to] = old[source]
            if k == "opacity":
                new[source] = new[to] = torch.logit(share)
            if k == "xyz":
                new[to] += 0.5 * scattered(source)
            state = adam.state.pop(old)
            for m in ("exp_avg", "exp_avg_sq"):
                state[m] = torch.cat([state[m], torch.zeros(more, *old.shape[1:])])
                state[m][fresh] = 0
            group["params"][0] = new.requires_grad_()
            adam.state[new] = state
        for group in adam.param_groups:
            cloud[group["name"]] = group["params"][0]

    def scattered(i):
        """a random step for each, as large as it is"""
        return (turned(cloud["turn"][i]) @ (cloud["size"][i].exp() * torch.randn(len(i), 3))[:, :, None])[:, :, 0]

    begun, order = time.time(), []
    for step in range(steps):
        if step in (0, int(steps * 0.15)):
            w, h = (W, H) if step else (W // 2, H // 2)
            real = pictures(w, h)
        order = order or [train[i] for i in torch.randperm(len(train))]
        i = order.pop()
        pace_now = adam.param_groups[0]["lr"] = pace["xyz"] * 0.01 ** (step / steps)
        made = lit(render(paint, cloud, looks[i], focal, near, w, h), tint[i])
        loss = 0.8 * (made - real[i]).abs().mean() + 0.2 * (1 - alike(made, real[i])) + 0.1 * (tint[i] ** 2).sum()
        # neither more opaque nor larger than it must be
        loss = loss + 0.01 * cloud["opacity"].sigmoid().mean() + 0.05 * cloud["size"].exp().mean() / extent
        adam.zero_grad(), light.zero_grad()
        loss.backward()
        adam.step(), light.step()
        with torch.no_grad():
            cloud["colour"].clamp_(0, 1)
            if step < steps * 0.8:
                # the ones that are nearly gone wander, until they find a place where they are of use
                loose = torch.sigmoid(-100 * (cloud["opacity"].sigmoid() - 0.005))[:, None]
                cloud["xyz"] += scattered(torch.arange(len(loose))) * loose * min(1, pace_now / extent * 1e4)
                if step >= 300 and step % 100 == 0:
                    renew()
            if step % 500 == 499 or step == steps - 1:
                shown = [lit(render(paint, cloud, looks[j], focal, near, w, h), (tint[j - 1] + tint[min(j + 1, len(tint) - 1)]) / 2).clamp(0, 1) for j in test]
                noise = np.mean([-10 * math.log10(float(((p - real[j]) ** 2).mean())) for p, j in zip(shown, test)])
                same = np.mean([float(alike(p, real[j])) for p, j in zip(shown, test)])
                print(f"{step + 1} steps, {time.time() - begun:.0f} s, {len(cloud['xyz'])} Gaussians. Frames left out: {noise:.2f} dB, SSIM {same:.3f}", flush=True)
                pairs = torch.cat([torch.cat([real[j], p]) for p, j in zip(shown, test)], 1)
                Image.fromarray((pairs.numpy() * 255).astype(np.uint8)).save(work / "left-out.png")
    done = {k: v.detach().numpy() for k, v in cloud.items()} | {"tint": tint.detach().numpy()[train], "near": np.float32(near)}
    np.savez(work / "fit.npz", **done)
    return done


# ---- the file ------------------------------------------------------------------------------------


def pack(work: Path, cloud: dict):
    import torch
    from scipy.spatial.transform import Rotation

    _, looks, focal, (points, colours) = poses(work)
    turns, eyes = looks[:, :, :3], -np.einsum("nji,nj->ni", looks[:, :, :3], looks[:, :, 3])
    # the camera never leans to a side, so down is what is square to the right of every frame
    down = np.linalg.svd(turns[:, 0])[2][2]
    down *= np.sign((turns[:, 1] @ down).mean())
    right = np.cross(down, [0, 0, 1])
    right /= np.linalg.norm(right)
    axes = np.stack([right, down, np.cross(right, down)])
    # the floor is the level with the most red points, and the eye is taken to be 1.5 metres over it
    r, g, b = colours.T
    count, edges = np.histogram((points @ down)[(r > 1.55 * g) & (r > 1.9 * b) & (r > 0.35)], 60)
    floor = edges[count.argmax() : count.argmax() + 2].mean()
    metre = 1.5 / (floor - np.median(eyes[:ARC] @ down))
    eyes = eyes @ axes.T * metre
    zero = np.array([eyes[:ARC, 0].mean(), floor * metre, eyes[:ARC, 2].mean()])
    eyes -= zero

    ahead = turns[:, 2] @ axes.T
    turn, tilt = np.unwrap(np.arctan2(ahead[:, 0], ahead[:, 2]))[:ARC], np.arcsin(ahead[:, 1])[:ARC]
    ten = math.radians(10)
    stops = np.arange(math.ceil(turn.min() / ten), math.floor(turn.max() / ten) + 1) * ten

    def along(v):
        """a line through what the camera did near each direction"""
        weights = np.exp(-0.25 * ((stops[:, None] - turn) / math.radians(12)) ** 2)
        lines = [np.polynomial.polynomial.polyfit(turn, v, 1, w=w) for w in weights]
        return np.array([a + b * s for (a, b), s in zip(lines, stops)])

    path = np.stack([stops, *(along(eyes[:ARC, k]) for k in range(3)), along(tilt)], 1).astype("<f4")

    xyz = cloud["xyz"] @ axes.T * metre - zero
    size = cloud["size"] + math.log(metre)
    opacity = 1 / (1 + np.exp(-cloud["opacity"]))
    light = cloud["tint"].mean(0)
    colour = cloud["colour"] + cloud["colour"] @ light[:, :3].T + light[:, 3]
    quaternion = Rotation.from_quat(np.roll(cloud["turn"], -1, 1))
    quaternion = np.roll((Rotation.from_matrix(axes) * quaternion).as_quat(), 1, 1)
    keep = opacity > 0.02
    low, high = np.percentile(xyz[keep], 0.05, 0) - 0.2, np.percentile(xyz[keep], 99.95, 0) + 0.2
    keep &= ((xyz > low) & (xyz < high)).all(1)
    xyz, size, opacity, colour, quaternion = (v[keep] for v in (xyz, size, opacity, colour, quaternion))
    least, most = np.percentile(size, 0.5), size.max()
    byte = lambda v: (v.clip(0, 1) * 255 + 0.5).astype(np.uint8)
    file = struct.pack("<II9f", len(xyz), len(path), *low, *high, least, most, focal) + path.tobytes()
    file += ((xyz - low) / (high - low) * 65535 + 0.5).astype("<u2").tobytes() + byte((size - least) / (most - least)).tobytes()
    file += np.round(quaternion * 127).astype(np.int8).tobytes() + byte(np.column_stack([colour, opacity])).tobytes()
    (MEDIA / "room.bin").write_bytes(file)
    print(f"{len(xyz)} Gaussians, {len(file)} bytes, {len(path)} stops from {stops[0]:.2f} to {stops[-1]:.2f}")

    x, y, z, tilt = (np.interp(START, stops, path[:, k]) for k in range(1, 5))
    look = Rotation.from_euler("yx", [-START, tilt])
    look = np.column_stack([look.as_matrix(), look.apply([-x, -y, -z])]).astype(np.float32)
    level = {"xyz": xyz, "size": size, "turn": quaternion, "opacity": np.log(opacity / (1 - opacity)), "colour": colour}
    level = {k: torch.tensor(np.asarray(v, dtype=np.float32)) for k, v in level.items()}
    still = render(painter(work), level, torch.tensor(look), focal, 0.15, 1280, 724, SOFT * (1280 / W) ** 2)
    Image.fromarray((still.clamp(0, 1).numpy() * 255 + 0.5).astype(np.uint8)).save(MEDIA / "room.webp", quality=80, method=6)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    place = Path(sys.argv[1])
    pack(place, fit(place, int(sys.argv[2]) if len(sys.argv) > 2 else 5000))

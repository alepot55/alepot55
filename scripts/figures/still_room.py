#!/usr/bin/env python3
"""One picture of the room for the first screen, sharper than any frame of the clip.

    python3 scripts/figures/still_room.py CLIP      needs ffmpeg, numpy and opencv. CLIP is the one of the README of SplatSLAM,
                                                    1518 by 858: public/media/splatslam.mp4 is a smaller copy of it

The camera moves slowly, so the frames before and after one show the same things a fraction of a pixel away. Each is moved onto the
middle one, at twice the size, and they are averaged where they agree. Nothing is drawn in: every pixel is a mean of pixels of the
clip, and then the edges are made as steep as they are around them. The left and the bottom go, with the axes of the viewer.

Writes public/media/splatslam-still.webp, and -1280 for a phone.
"""
import pathlib
import subprocess
import sys
import tempfile

import cv2
import numpy as np

OUT = pathlib.Path(__file__).resolve().parents[2] / "public/media"
MIDDLE, NEAR, K = 201, 7, 2
LEFT, BOTTOM = 61, 824  # of a frame, in its pixels
SIZES = {"": 2160, "-1280": 1280}


def frames(clip, folder):
    pick = f"select='between(n,{MIDDLE - NEAR},{MIDDLE + NEAR})'"
    subprocess.run(["ffmpeg", "-v", "error", "-i", clip, "-vf", pick, "-fps_mode", "passthrough", f"{folder}/%02d.png"], check=True)
    return [cv2.imread(str(p)).astype(np.float32) / 255 for p in sorted(pathlib.Path(folder).glob("*.png"))]


def merge(shots):
    middle = shots[NEAR]
    h, w = middle.shape[:2]
    large = cv2.resize(middle, (w * K, h * K), interpolation=cv2.INTER_LANCZOS4)
    grey = lambda im: (cv2.cvtColor(np.clip(im, 0, 1), cv2.COLOR_BGR2GRAY) * 255).astype(np.uint8)
    y, x = np.mgrid[0 : h * K, 0 : w * K].astype(np.float32)
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    flow.setFinestScale(0)
    flow.setVariationalRefinementIterations(8)
    total, weight, seen = large.copy(), np.ones((h * K, w * K, 1), np.float32), [middle]
    for shot in shots:
        # the recorder repeats frames
        if min(float(np.abs(shot - s).mean()) for s in seen) < 0.004:
            continue
        seen.append(shot)
        move = cv2.resize(flow.calc(grey(middle), grey(shot), None), (w * K, h * K), interpolation=cv2.INTER_CUBIC)
        u, v = (x + 0.5) / K - 0.5 + move[..., 0], (y + 0.5) / K - 0.5 + move[..., 1]
        moved = cv2.remap(shot, u, v, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        apart = np.abs(cv2.GaussianBlur(moved, (0, 0), 2.5) - cv2.GaussianBlur(large, (0, 0), 2.5)).max(2, keepdims=True)
        inside = ((u >= 0) & (v >= 0) & (u <= w - 1) & (v <= h - 1))[..., None]
        trust = np.exp(-((apart / 0.02) ** 2)) * inside
        total += moved * trust
        weight += trust
    mean = total / weight
    sharp = mean + 0.9 * (mean - cv2.GaussianBlur(mean, (0, 0), 2.2))
    # never lighter or darker than what is around
    return np.clip(sharp, cv2.erode(mean, np.ones((5, 5))) - 0.02, cv2.dilate(mean, np.ones((5, 5))) + 0.02)


with tempfile.TemporaryDirectory() as folder:
    picture = np.clip(merge(frames(sys.argv[1], folder)) * 255, 0, 255)[: BOTTOM * K, LEFT * K :]
for name, wide in SIZES.items():
    small = cv2.resize(picture, (wide, round(wide * 792 / 1400)), interpolation=cv2.INTER_AREA)
    path = OUT / f"splatslam-still{name}.webp"
    cv2.imwrite(str(path), small, [cv2.IMWRITE_WEBP_QUALITY, 80])
    print(path.name, small.shape[1::-1], path.stat().st_size)

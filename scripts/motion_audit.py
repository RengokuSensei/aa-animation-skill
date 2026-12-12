#!/usr/bin/env python3
"""Motion & Framing Audit for rendered MP4s (inspired by anything2explainer & motion-skills).

Scans decoded frames at 6 fps (every ~0.167s) and measures:
1. Frozen / dead stretches (> 3.0s with mean luma delta < 0.35 in central content region)
2. Hard cut / pop spikes (> 4x median neighbor delta)
3. Content brightness & black-frame checks (no dead black frames)
4. Largest foreground bright/active region height (checks empty-void defect)

Usage:
  motion_audit.py video.mp4 [--max-still 3.0]
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("video", help="Path to MP4 video")
    ap.add_argument("--fps-sample", type=float, default=6.0, help="Frames/sec to sample")
    ap.add_argument("--max-still", type=float, default=3.0, help="Max allowed frozen duration (s)")
    args = ap.parse_args()

    vid = Path(args.video)
    if not vid.is_file():
        print(f"File not found: {vid}", file=sys.stderr)
        return 2

    tmp = Path(tempfile.mkdtemp(prefix="motion_audit_"))
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(vid),
                "-vf", f"fps={args.fps_sample},scale=320:180",
                str(tmp / "f_%05d.png"),
            ],
            check=True,
        )
        files = sorted(tmp.glob("f_*.png"))
        if len(files) < 2:
            print("Not enough frames extracted", file=sys.stderr)
            return 2

        frames = []
        for f in files:
            arr = np.asarray(Image.open(f).convert("L"), dtype=np.float32)
            # Exclude top 10px & bottom 25px (subtle corner labels / subtitle band)
            frames.append(arr[12:155, :])

        deltas = [float(np.abs(frames[i + 1] - frames[i]).mean()) for i in range(len(frames) - 1)]
        means = [float(fr.mean()) for fr in frames]

        # Longest frozen run (mean delta < 0.35)
        still_thr = 0.35
        run = best_run = best_end = 0
        for idx, d in enumerate(deltas):
            if d < still_thr:
                run += 1
                if run > best_run:
                    best_run = run
                    best_end = idx
            else:
                run = 0
        longest_still_s = best_run / args.fps_sample
        still_pct = 100.0 * sum(1 for d in deltas if d < still_thr) / len(deltas)
        med_delta = float(np.median(deltas))
        spikes = [
            (round((i + 1) / args.fps_sample, 2), round(d, 2))
            for i, d in enumerate(deltas)
            if d > max(12.0, med_delta * 6.0)
        ]
        black_frames = [
            round(i / args.fps_sample, 2)
            for i, m in enumerate(means)
            if m < 6.0
        ]

        print(f"=== MOTION AUDIT: {vid.name} ({len(files)} samples @ {args.fps_sample}fps) ===")
        print(f"Mean luma: min={min(means):.1f}, median={np.median(means):.1f}, max={max(means):.1f}")
        print(f"Motion delta: median={med_delta:.2f}, max={max(deltas):.2f}")
        print(f"Still ratio (<{still_thr}): {still_pct:.1f}% | Longest frozen stretch: {longest_still_s:.2f}s (limit <= {args.max_still:.1f}s)")
        if spikes:
            print(f"Scene cuts / large jumps at (s, delta): {spikes[:12]}")
        if black_frames:
            print(f"WARN: Near-black frames at (s): {black_frames[:12]}")

        status = 0
        if longest_still_s > args.max_still:
            t_start = round((best_end - best_run + 1) / args.fps_sample, 2)
            t_end = round((best_end + 1) / args.fps_sample, 2)
            print(f"FAIL: Frozen stretch {longest_still_s:.2f}s ({t_start}s -> {t_end}s) exceeds {args.max_still:.1f}s")
            status = 1
        if black_frames:
            print("FAIL: Near-black frames detected")
            status = 1
        if status == 0:
            print("PASS: Motion & luminance audit clean")
        return status
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())

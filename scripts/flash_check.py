#!/usr/bin/env python3
"""Every-frame white-flash and sudden brightness-spike detector for rendered videos.

Adapted from still-to-film/flash_check.py (MIT). Decodes 100% of frames at 64x64 grey
and flags frames whose mean luma > --white or jump > --jump above the local median.

Usage:
  flash_check.py out/final.mp4
  flash_check.py out/final.mp4 --white 200 --jump 40 --csv out/luma.csv
"""
import argparse
import json
import subprocess
import sys
import numpy as np


def probe_fps(path: str) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "json", path],
        capture_output=True, text=True, check=True,
    ).stdout
    n, d = json.loads(out)["streams"][0]["r_frame_rate"].split("/")
    return float(n) / max(1.0, float(d))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", help="MP4 video to inspect")
    ap.add_argument("--white", type=float, default=205.0, help="Mean luma (0-255) flagging near-white frame")
    ap.add_argument("--jump", type=float, default=42.0, help="Luma jump over local median flagging flash")
    ap.add_argument("--window", type=int, default=9, help="Frames in local median window")
    ap.add_argument("--csv", help="Optional CSV output path")
    args = ap.parse_args()

    fps = probe_fps(args.video)
    w, h = 64, 64
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", args.video, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        capture_output=True, check=True,
    ).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    if len(fr) == 0:
        print("FAIL: Video contains 0 frames", file=sys.stderr)
        return 2

    luma = fr.mean((1, 2))
    peak = np.percentile(fr.reshape(len(fr), -1), 95, axis=1)
    pad = args.window // 2
    padded = np.pad(luma, pad, mode="edge")
    med = np.array([np.median(padded[i:i + args.window]) for i in range(len(luma))])
    flag = (luma > args.white) | ((luma - med) > args.jump) | ((peak > 250) & ((luma - med) > args.jump * 0.6))

    if args.csv:
        np.savetxt(
            args.csv,
            np.c_[np.arange(len(luma)) / fps, luma, med],
            delimiter=",", header="t,luma,median", comments="", fmt="%.3f",
        )

    print(f"FLASH_CHECK: {len(luma)} frames @ {fps:.2f} fps | mean_luma={luma.mean():.1f} | max_luma={luma.max():.1f}")
    if not flag.any():
        print("PASS: Zero unwanted flashes or brightness spikes detected")
        return 0

    idx = np.nonzero(flag)[0]
    runs = np.split(idx, np.nonzero(np.diff(idx) > 1)[0] + 1)
    for r in runs:
        print(
            f"FLASH {r[0] / fps:8.3f}s - {r[-1] / fps:8.3f}s  "
            f"frames {r[0]}-{r[-1]}  luma={luma[r].max():.0f} (local_med={med[r].min():.0f})"
        )
    return 1


if __name__ == "__main__":
    sys.exit(main())

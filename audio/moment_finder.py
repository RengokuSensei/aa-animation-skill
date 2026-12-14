#!/usr/bin/env python3
"""Luma + Chroma Motion Moment Finder for Motion Videos (Clipwing real-sfx pattern).

Samples rendered video via ffmpeg signalstats (YDIF + UDIF + VDIF) so soft pastel gradients,
glows, and color transitions trigger candidate SFX timestamps just as reliably as hard cuts.

Usage:
  python3 moment_finder.py draft.mp4 [--fine] [--fps 15] [--max 32] [--out moments.json]
"""
from __future__ import annotations

import argparse
import json
import re
import statistics
import subprocess
import sys
from pathlib import Path


def probe_video(video: Path) -> dict:
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate", "-of", "json", str(video)],
        capture_output=True, text=True, check=True,
    )
    j = json.loads(p.stdout)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), {})
    num, _, den = v.get("r_frame_rate", "30/1").partition("/")
    return {
        "duration": float(j["format"]["duration"]),
        "width": v.get("width"),
        "height": v.get("height"),
        "fps": round(float(num) / max(float(den or 1), 1.0), 3),
    }


def extract_diff_series(video: Path, fps: float) -> tuple[list[float], list[float], list[float]]:
    """Measure per-frame YDIF (luma) and UDIF+VDIF (chroma) changes across the full clip."""
    res = subprocess.run(
        [
            "ffmpeg", "-v", "error", "-nostdin", "-i", str(video), "-an",
            "-vf", f"fps={fps},scale=160:-2,signalstats,metadata=print:file=-",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    ts: list[float] = []
    ys: list[float] = []
    cs: list[float] = []
    t = y = u = v = None
    for line in res.stdout.splitlines():
        m_pts = re.search(r"pts_time:([\d.]+)", line)
        if m_pts:
            if t is not None and y is not None:
                ts.append(t)
                ys.append(y)
                cs.append((u or 0.0) + (v or 0.0))
            t, y, u, v = float(m_pts.group(1)), None, None, None
            continue
        m_dif = re.search(r"signalstats\.([YUV])DIF=([\d.]+)", line)
        if m_dif:
            val = float(m_dif.group(2))
            ch = m_dif.group(1)
            if ch == "Y":
                y = val
            elif ch == "U":
                u = val
            else:
                v = val
    if t is not None and y is not None:
        ts.append(t)
        ys.append(y)
        cs.append((u or 0.0) + (v or 0.0))
    return ts, ys, cs


def detect_peaks(ts: list[float], sig: list[float], fps: float, floor: float = 0.35, k: float = 3.2, min_gap: float = 0.16) -> list[tuple[float, float]]:
    n = len(sig)
    if n < 5:
        return []
    half = max(2, int(0.6 * fps))
    base = [statistics.median(sig[max(0, i - half): i + half + 1]) for i in range(n)]
    res = [s - b for s, b in zip(sig, base)]
    med = statistics.median(res)
    mad = statistics.median(abs(r - med) for r in res) or 0.05
    thr = max(floor, k * 1.4826 * mad)
    out: list[tuple[float, float]] = []
    for i in range(1, n - 1):
        if res[i] > thr and res[i] >= res[i - 1] and res[i] >= res[i + 1]:
            if out and ts[i] - out[-1][0] < min_gap:
                if res[i] > out[-1][1]:
                    out[-1] = (ts[i], res[i])
                continue
            out.append((ts[i], res[i]))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path, help="Rendered video file")
    ap.add_argument("--fps", type=float, default=15.0, help="Analysis sampling fps (default: 15)")
    ap.add_argument("--fine", action="store_true", help="Include chroma-plane peaks (UDIF+VDIF) for soft hue/glow motion")
    ap.add_argument("--max", type=int, default=32, help="Maximum moments returned (sorted by strength)")
    ap.add_argument("--out", type=Path, default=None, help="Optional JSON output path")
    args = ap.parse_args()

    meta = probe_video(args.video)
    ts, ys, cs = extract_diff_series(args.video, args.fps)
    luma_peaks = detect_peaks(ts, ys, args.fps, floor=0.45, k=3.2)
    moments = [{"t": round(t, 3), "score": round(sc, 3), "src": "luma", "hint": "whoosh_sub" if sc > 4.0 else "tick"} for t, sc in luma_peaks]

    if args.fine:
        chroma_peaks = detect_peaks(ts, cs, args.fps, floor=0.30, k=3.0)
        for t, sc in chroma_peaks:
            if not any(abs(m["t"] - t) < 0.16 for m in moments):
                moments.append({"t": round(t, 3), "score": round(sc, 3), "src": "chroma", "hint": "shimmer"})

    moments.sort(key=lambda m: -m["score"])
    moments = moments[: args.max]
    moments.sort(key=lambda m: m["t"])
    payload = {"video": str(args.video), "meta": meta, "moments": moments}

    text = json.dumps(payload, indent=2)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text + "\n", encoding="utf-8")
        print(f"Wrote {len(moments)} motion moments -> {args.out}")
    else:
        print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())

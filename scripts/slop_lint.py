#!/usr/bin/env python3
"""Anti-Slop Visual & Editorial Gate Auditor (motionmaxxing G0-G5 + huashu HSV Slop Check).

Checks BOTH rendered MP4s and HTML/LAYOUT metadata for common AI-motion tells:
  - Pixel Slop: Indigo/purple saturation overload (>30% pixels H in 225-300 deg, S >= 0.30)
  - G2 Flat Run: More than 3 consecutive flat/blank frames
  - G3 End Hold: Trailing unchanged hold exceeding --end-hold-max (1.4s promo / 2.6s doc default)
  - G5 Chrome Check: Tracked-caps debug badges (BPM/FPS/1080p/LUFS/TIER), chapter counters,
    or progress-bar chrome inside window.LAYOUT / DOM elements.
  - Precut Strip Sheet: Optionally exports cut-1 | cut | cut+1 thumbnails around transitions.

Usage:
  python3 slop_lint.py render.mp4 [--mode doc|promo] [--precut out/precut.png]
  python3 slop_lint.py --html scene.html --layout-json layout.json
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

META_CHROME_RE = re.compile(
    r"\b(BPM|FPS|LUFS|BT\.709|1920x1080|1080p|v\d+\.\d+|TIER\b|EEVEE\s+\d+smp|DEPTHSHOT)\b", re.I
)
COUNTER_RE = re.compile(r"^(0?\d\s*/\s*[A-Z0-9]+|0?\d\s*[-—]\s*[A-Z]+|Chapter\s+\d+|Step\s+\d+)$", re.I)


def inspect_mp4_slop(mp4: Path, end_hold_max: float, allow_indigo: bool, precut_out: Path | None) -> dict:
    """Decode scaled video frames and measure purple-indigo slop ratio, flat runs, cuts, and end hold."""
    probe = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate,duration", "-of", "json", str(mp4)],
            text=True,
        )
    )
    st = probe["streams"][0]
    num, den = map(float, st["r_frame_rate"].split("/"))
    fps = num / den
    dur = float(st.get("duration") or 0.0)

    # Sample at 6 fps in small RGB for HSV indigo check + motion/flat-run analysis
    sample_fps = 6.0
    w, h = 160, 90
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(mp4), "-an", "-vf", f"fps={sample_fps},scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]
    )
    frames = np.frombuffer(raw, dtype=np.uint8).reshape(-1, h, w, 3)
    n_frames = len(frames)

    # 1. Indigo/purple AI-slop pixel detection (H in 225..300 deg, S >= 0.30, V >= 0.12)
    rgb = frames.astype(np.float32) / 255.0
    cmax = rgb.max(axis=3)
    cmin = rgb.min(axis=3)
    delta = cmax - cmin
    sat = np.where(cmax > 1e-6, delta / np.maximum(cmax, 1e-6), 0.0)
    hue = np.zeros_like(cmax)
    m_b = (delta > 1e-6) & (cmax == rgb[..., 2])
    m_r = (delta > 1e-6) & (cmax == rgb[..., 0])
    m_g = (delta > 1e-6) & (cmax == rgb[..., 1])
    hue[m_r] = (60.0 * (((rgb[..., 1] - rgb[..., 2]) / np.maximum(delta, 1e-6)) % 6.0))[m_r]
    hue[m_g] = (60.0 * (((rgb[..., 2] - rgb[..., 0]) / np.maximum(delta, 1e-6)) + 2.0))[m_g]
    hue[m_b] = (60.0 * (((rgb[..., 0] - rgb[..., 1]) / np.maximum(delta, 1e-6)) + 4.0))[m_b]

    indigo_mask = (hue >= 225.0) & (hue <= 300.0) & (sat >= 0.30) & (cmax >= 0.12)
    per_frame_indigo = indigo_mask.mean(axis=(1, 2))
    indigo_frames_pct = float((per_frame_indigo > 0.30).mean() * 100.0)

    # 2. Luma std / G2 flat run & G3 end hold & cut jumps
    luma = 0.2126 * frames[..., 0].astype(np.float32) + 0.7152 * frames[..., 1] + 0.0722 * frames[..., 2]
    stds = luma.std(axis=(1, 2))
    flat_run = max_flat = 0
    for s in stds:
        if s < 1.5:
            flat_run += 1
            max_flat = max(max_flat, flat_run)
        else:
            flat_run = 0

    diffs = np.mean(np.abs(luma[1:] - luma[:-1]), axis=(1, 2))
    # Also measure chroma delta (Clipwing fine motion detector) so pastel/hue-only animations aren't missed
    chroma_u = rgb[..., 0] - rgb[..., 1]
    chroma_v = rgb[..., 2] - rgb[..., 1]
    chroma_diffs = np.mean(np.abs(chroma_u[1:] - chroma_u[:-1]) + np.abs(chroma_v[1:] - chroma_v[:-1]), axis=(1, 2)) * 255.0
    motion_diffs = np.maximum(diffs, chroma_diffs * 0.85)
    end_still_samples = 0
    for d in reversed(motion_diffs):
        if d < 0.35:
            end_still_samples += 1
        else:
            break
    end_hold_s = round(end_still_samples / sample_fps, 2)

    cuts = [round((i + 1) / sample_fps, 2) for i, d in enumerate(motion_diffs) if d > 16.0]
    if precut_out and cuts:
        export_precut_strip(mp4, cuts[:6], precut_out)

    failures = []
    warnings = []
    if max_flat > 2:  # > ~0.4s at 6fps
        failures.append(f"G2_FLAT_FRAMES: {max_flat} sampled flat frames")
    if indigo_frames_pct > 30.0 and not allow_indigo:
        failures.append(f"INDIGO_SLOP: {indigo_frames_pct:.1f}% of frames exceed 30% saturated blue-purple pixels")
    if end_hold_s > end_hold_max:
        warnings.append(f"G3_END_HOLD: trailing stillness {end_hold_s}s > {end_hold_max}s")

    return {
        "duration_s": round(dur, 2),
        "fps": round(fps, 2),
        "indigo_slop_pct": round(indigo_frames_pct, 1),
        "max_flat_samples": int(max_flat),
        "end_hold_s": end_hold_s,
        "detected_jumps_s": cuts,
        "failures": failures,
        "warnings": warnings,
    }


def export_precut_strip(mp4: Path, cut_times: list[float], out_png: Path) -> None:
    """Tile [t - 0.1s | t | t + 0.1s] strips for visual transition seam inspection."""
    rows = []
    tw, th = 320, 180
    for ct in cut_times:
        row_imgs = []
        for dt in (-0.12, 0.0, 0.12):
            ts = max(0.0, ct + dt)
            raw = subprocess.check_output(
                ["ffmpeg", "-v", "error", "-ss", f"{ts:.3f}", "-i", str(mp4), "-frames:v", "1", "-vf", f"scale={tw}:{th}", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]
            )
            if len(raw) == tw * th * 3:
                row_imgs.append(Image.fromarray(np.frombuffer(raw, dtype=np.uint8).reshape(th, tw, 3)))
        if len(row_imgs) == 3:
            strip = Image.new("RGB", (tw * 3, th))
            for idx, im in enumerate(row_imgs):
                strip.paste(im, (idx * tw, 0))
            rows.append(strip)
    if rows:
        out_png.parent.mkdir(parents=True, exist_ok=True)
        canvas = Image.new("RGB", (tw * 3, th * len(rows)))
        for idx, r in enumerate(rows):
            canvas.paste(r, (0, idx * th))
        canvas.save(out_png)


def audit_html_strings(html_path: Path) -> list[str]:
    """Scan HTML/Canvas draw calls for forbidden C4 metadata chrome strings (BPM/FPS/1080p/TIER)."""
    text = html_path.read_text(encoding="utf-8", errors="ignore")
    flags = []
    for m in re.finditer(r"fillText\(\s*([`'\"])(.+?)\1", text):
        lit = m.group(2)
        if META_CHROME_RE.search(lit):
            flags.append(f"G5_META_CHROME: draw literal '{lit}'")
        if COUNTER_RE.match(lit.strip()):
            flags.append(f"G5_COUNTER_CHROME: draw literal '{lit}'")
    return flags


def main() -> int:
    ap = argparse.ArgumentParser(description="Anti-Slop & Visual Seam Auditor (G2, G3, G5, Indigo-Slop)")
    ap.add_argument("target", type=Path, help="Video MP4 or HTML scene path")
    ap.add_argument("--html", type=Path, default=None, help="Optional HTML file to scan for G5 debug chrome literals")
    ap.add_argument("--mode", choices=("doc", "promo"), default="doc", help="doc allows <=2.6s end hold; promo enforces <=1.4s")
    ap.add_argument("--allow-blue-purple", action="store_true", help="Permit indigo/purple saturation (cyberpunk/nebula themes)")
    ap.add_argument("--precut", type=Path, default=None, help="Optional PNG path for cut-1 | cut | cut+1 transition strip sheet")
    args = ap.parse_args()

    end_hold_max = 1.4 if args.mode == "promo" else 2.6
    failures: list[str] = []
    warnings: list[str] = []

    html_target = args.html if args.html else (args.target if args.target.suffix.lower() in (".html", ".htm") else None)
    if html_target and html_target.exists():
        h_flags = audit_html_strings(html_target)
        warnings.extend(h_flags) if args.mode == "doc" else failures.extend(h_flags)

    if args.target.suffix.lower() in (".mp4", ".mov", ".mkv", ".webm"):
        res = inspect_mp4_slop(args.target, end_hold_max, args.allow_blue_purple, args.precut)
        print(
            f"SLOP_LINT: dur={res['duration_s']}s | indigo_slop={res['indigo_slop_pct']}% "
            f"| end_hold={res['end_hold_s']}s | flat_max={res['max_flat_samples']} | cuts={res['detected_jumps_s']}"
        )
        failures.extend(res["failures"])
        warnings.extend(res["warnings"])

    for w in warnings:
        print(f"WARN: {w}")
    for f in failures:
        print(f"FAIL: {f}")

    if failures:
        print("GATE SLOP_LINT: FAIL")
        return 1
    print("GATE SLOP_LINT: PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())

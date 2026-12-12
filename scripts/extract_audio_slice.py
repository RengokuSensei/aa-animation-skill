#!/usr/bin/env python3
"""Slice an audio stem and detect speech pause boundaries / word timing.

Uses FFmpeg silencedetect + optional faster-whisper/whisper if available so
animation keyframes align directly to measured voice pauses and phrase peaks.

Usage:
  extract_audio_slice.py input.mp3 --start 0.0 --end 45.0 --out slice.wav
  extract_audio_slice.py slice.wav --analyze
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def detect_pauses(audio_path: Path, noise_db: str = "-34dB", min_dur: float = 0.25):
    cmd = [
        "ffmpeg", "-i", str(audio_path),
        "-af", f"silencedetect=noise={noise_db}:d={min_dur}",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    silences = []
    cur_start = None
    for line in res.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([0-9.]+)", line)
        m2 = re.search(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", line)
        if m1:
            cur_start = float(m1.group(1))
        elif m2 and cur_start is not None:
            silences.append({
                "start": round(cur_start, 3),
                "end": round(float(m2.group(1)), 3),
                "dur": round(float(m2.group(2)), 3),
            })
            cur_start = None
    dur_str = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(audio_path)],
        text=True,
    ).strip()
    return {"duration": round(float(dur_str), 3), "pauses": silences}


def try_whisper(audio_path: Path):
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("base", device="cpu", compute_type="int8")
        segments, _ = model.transcribe(str(audio_path), word_timestamps=True)
        out = []
        for s in segments:
            out.append({
                "start": round(s.start, 3),
                "end": round(s.end, 3),
                "text": s.text.strip(),
                "words": [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for w in (s.words or [])],
            })
        return out
    except Exception:
        return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio", help="Input audio file")
    ap.add_argument("--start", type=float, default=None)
    ap.add_argument("--end", type=float, default=None)
    ap.add_argument("--out", help="Output sliced WAV/MP3 path")
    ap.add_argument("--analyze", action="store_true", help="Print JSON speech pause + transcript timing")
    ap.add_argument("--json-out", help="Write timing JSON to file")
    args = ap.parse_args()

    src = Path(args.audio)
    if not src.is_file():
        print(f"Audio not found: {src}", file=sys.stderr)
        return 2

    target = src
    if args.out and (args.start is not None or args.end is not None):
        out_p = Path(args.out)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        cmd = ["ffmpeg", "-y", "-loglevel", "error"]
        if args.start is not None:
            cmd += ["-ss", str(args.start)]
        if args.end is not None:
            cmd += ["-to", str(args.end)]
        cmd += ["-i", str(src), "-ar", "48000", "-ac", "1", str(out_p)]
        subprocess.run(cmd, check=True)
        target = out_p
        print(f"Sliced audio -> {target}")

    if args.analyze or args.json_out:
        info = detect_pauses(target)
        words = try_whisper(target)
        if words is not None:
            info["segments"] = words
        payload = json.dumps(info, ensure_ascii=False, indent=2)
        if args.json_out:
            Path(args.json_out).write_text(payload, encoding="utf-8")
            print(f"Wrote timing JSON -> {args.json_out}")
        else:
            print(payload)
    return 0


if __name__ == "__main__":
    sys.exit(main())

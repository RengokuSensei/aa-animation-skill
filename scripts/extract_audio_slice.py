#!/usr/bin/env python3
"""Slice an audio stem, detect speech pause boundaries, and map musical BPM/beats/drops.

Uses FFmpeg silencedetect + optional faster-whisper/whisper for word timestamps,
plus librosa (or pure NumPy/SciPy spectral flux + onset energy fallback) for BPM,
beat grid, 4/4 bar downbeats, and musical drop detection (--beats).

Usage:
  extract_audio_slice.py input.mp3 --start 0.0 --end 45.0 --out slice.wav
  extract_audio_slice.py slice.wav --analyze --beats --json-out timing.json
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
import numpy as np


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


def detect_beats_and_drop(audio_path: Path):
    """Detect BPM, beat timestamps, 4/4 downbeats, and major energy drop time."""
    try:
        import librosa
        y, sr = librosa.load(str(audio_path), sr=22050, mono=True)
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(np.atleast_1d(tempo)[0])
        beats = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr)]
        engine = "librosa"
    except Exception:
        # Zero-dependency fallback: FFmpeg PCM mono decode + RMS onset & autocorrelation BPM
        sr = 8000
        raw = subprocess.check_output(
            ["ffmpeg", "-v", "error", "-i", str(audio_path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        )
        y = np.frombuffer(raw, np.float32)
        if len(y) < sr:
            return {"engine": "fallback", "bpm": 0.0, "beats": [], "bars": [], "drop_time_s": 0.0}
        hop = 256
        frames = np.lib.stride_tricks.sliding_window_view(y, 512)[::hop]
        env = np.sqrt(np.mean(frames ** 2, axis=1))
        flux = np.maximum(0.0, np.diff(env, prepend=env[0]))
        fps_env = sr / hop
        ac = np.correlate(flux - flux.mean(), flux - flux.mean(), mode="full")[len(flux) - 1:]
        lo_lag = max(1, int(fps_env * 60.0 / 170.0))
        hi_lag = min(len(ac) - 1, int(fps_env * 60.0 / 60.0))
        best_lag = lo_lag + int(np.argmax(ac[lo_lag:hi_lag + 1])) if hi_lag > lo_lag else max(1, lo_lag)
        bpm = round(60.0 * fps_env / max(1, best_lag), 2)
        step_s = 60.0 / max(40.0, bpm)
        first_peak_idx = int(np.argmax(flux[:max(1, min(len(flux), int(2.5 * fps_env)))]))
        t0 = first_peak_idx / fps_env
        dur_s = len(y) / sr
        beats = [round(t0 + k * step_s, 3) for k in range(int((dur_s - t0) / step_s) + 1)]
        engine = "numpy-onset"

    # Find steepest short-window RMS jump (2.0s after vs 2.0s before) -> likely musical drop
    sr_d = 4000
    raw_d = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(audio_path), "-ac", "1", "-ar", str(sr_d), "-f", "f32le", "-"],
    )
    yd = np.frombuffer(raw_d, np.float32)
    win = int(2.0 * sr_d)
    drop_s = 0.0
    if len(yd) > win * 2:
        sq = yd ** 2
        cs = np.concatenate([[0.0], np.cumsum(sq)])
        step = int(0.1 * sr_d)
        best_jump = -1.0
        for idx in range(win, len(yd) - win, step):
            e_before = (cs[idx] - cs[idx - win]) / win
            e_after = (cs[idx + win] - cs[idx]) / win
            jump = e_after - e_before * 1.4
            if jump > best_jump and e_after > 1e-4:
                best_jump = jump
                drop_s = round(idx / sr_d, 3)

    bars = beats[::4] if len(beats) >= 4 else beats
    return {
        "engine": engine,
        "bpm": round(bpm, 2),
        "beats": beats[:240],
        "bars": bars[:60],
        "drop_time_s": drop_s,
    }


def try_whisperx(wav_path: Path, lang: str = "en"):
    """Optional forced word-level alignment via m-bain/whisperX CLI when installed."""
    if not shutil.which("whisperx"):
        return None
    out_dir = wav_path.parent / "_wx_tmp"
    out_dir.mkdir(parents=True, exist_ok=True)
    cmd = ["whisperx", str(wav_path), "--output_format", "json", "--output_dir", str(out_dir), "--compute_type", "int8", "--language", lang]
    try:
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
        jfile = out_dir / (wav_path.stem + ".json")
        if jfile.exists():
            data = json.loads(jfile.read_text(encoding="utf-8"))
            words = []
            for seg in data.get("segments", []):
                for w in seg.get("words", []):
                    words.append({"word": w.get("word", ""), "start": w.get("start"), "end": w.get("end")})
            return {"segments": data.get("segments", []), "word_timestamps": words}
    except (subprocess.SubprocessError, OSError, json.JSONDecodeError):
        return None
    return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio", help="Input audio file")
    ap.add_argument("--start", type=float, default=None)
    ap.add_argument("--end", type=float, default=None)
    ap.add_argument("--out", help="Output sliced WAV/MP3 path")
    ap.add_argument("--analyze", action="store_true", help="Print JSON speech pause + transcript timing")
    ap.add_argument("--beats", action="store_true", help="Extract BPM, beat grid, 4/4 bars, and musical drop")
    ap.add_argument("--whisperx", action="store_true", help="Attempt WhisperX forced word-level alignment when available")
    ap.add_argument("--lang", default="en", help="Language code for WhisperX (e.g. en, hi)")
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

    if args.analyze or args.beats or args.whisperx or args.json_out:
        info = detect_pauses(target) if (args.analyze or args.whisperx or args.json_out) else {}
        if args.whisperx:
            wx = try_whisperx(target, args.lang)
            if wx:
                info.update(wx)
        if ("segments" not in info) and (args.analyze or args.json_out):
            words = try_whisper(target)
            if words is not None:
                info["segments"] = words
        if args.beats:
            info["rhythm"] = detect_beats_and_drop(target)
        payload = json.dumps(info, ensure_ascii=False, indent=2)
        if args.json_out:
            Path(args.json_out).write_text(payload, encoding="utf-8")
            print(f"Wrote timing JSON -> {args.json_out}")
        else:
            print(payload)
    return 0


if __name__ == "__main__":
    sys.exit(main())

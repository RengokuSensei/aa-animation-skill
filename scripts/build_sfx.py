#!/usr/bin/env python3
"""Procedural SFX & Room-Tone Synthesizer (48 kHz 24-bit WAV, zero external samples).

Inspired by cinematic-skill/build_sfx.py and teardown/sfx. Synthesizes every sound
from spectral band-filtered noise and harmonic partials using NumPy (+ optional SciPy)
so renders remain 100% reproducible, offline, and royalty-free.

Cue formats accepted (--cues):
  {"duration": 30.0, "room_tone": [[0, 30]], "cues": [{"type": "whoosh", "t": 1.2, "gain": 0.9}]}
or plain list of cues:
  [{"type": "whoosh", "t": 1.2, "gain": 0.9}, ...]  (pass --duration if omitting wrapper)

Usage:
  build_sfx.py --list
  build_sfx.py --cues cues.json --out audio/sfx.wav
  build_sfx.py --demo boom --out out/demo_boom.wav
"""
from __future__ import annotations

import argparse
import inspect
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
BLOCK = 4096
HOP = BLOCK // 2
_LEAD_S = 0.025


def n_of(sec: float) -> int:
    return max(1, int(round(sec * SR)))


def envelope(points, n: int) -> np.ndarray:
    return np.interp(np.linspace(0.0, 1.0, n), [p[0] for p in points], [p[1] for p in points])


def sweep(a: float, b: float, n: int, curve: float = 1.0) -> np.ndarray:
    return a + (b - a) * (np.linspace(0.0, 1.0, n) ** curve)


def _band_mask(freqs: np.ndarray, lo: float, hi: float, tilt: float) -> np.ndarray:
    mask = np.zeros_like(freqs)
    mask[(freqs >= lo) & (freqs <= hi)] = 1.0
    lower = (freqs < lo) & (freqs > lo / 2.0)
    if lower.any():
        mask[lower] = 0.5 - 0.5 * np.cos(np.pi * (freqs[lower] - lo / 2.0) / max(1e-6, lo / 2.0))
    upper = (freqs > hi) & (freqs < hi * 2.0)
    if upper.any():
        mask[upper] = 0.5 + 0.5 * np.cos(np.pi * (freqs[upper] - hi) / max(1e-6, hi))
    if tilt:
        with np.errstate(divide="ignore"):
            mask *= np.where(freqs > 0, (np.maximum(freqs, 1.0) / 1000.0) ** tilt, 0.0)
    return mask


def band_noise(n: int, lo, hi, amp, seed: int, tilt: float = 0.0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    source = rng.standard_normal(n + BLOCK)
    out = np.zeros(n + BLOCK, dtype=np.float64)
    window = np.hanning(BLOCK)
    freqs = np.fft.rfftfreq(BLOCK, 1.0 / SR)
    lo_arr = np.full(n, lo, np.float64) if np.isscalar(lo) else np.asarray(lo, np.float64)
    hi_arr = np.full(n, hi, np.float64) if np.isscalar(hi) else np.asarray(hi, np.float64)
    for start in range(0, n, HOP):
        c = min(start + HOP, n - 1)
        spec = np.fft.rfft(source[start:start + BLOCK] * window)
        spec *= _band_mask(freqs, max(float(lo_arr[c]), 1.0), max(float(hi_arr[c]), 2.0), tilt)
        out[start:start + BLOCK] += np.fft.irfft(spec, BLOCK)
    out = out[:n]
    peak = float(np.max(np.abs(out)))
    return (out / peak if peak > 0 else out) * amp


def tone(n: int, freq: float, decay: float, partials=(1.0, 2.01, 3.03)) -> np.ndarray:
    t = np.arange(n) / SR
    return sum((0.6 ** i) * np.sin(2 * np.pi * freq * r * t) for i, r in enumerate(partials)) * np.exp(-t / decay)


def hit(n: int, lo: float, hi: float, decay: float, seed: int) -> np.ndarray:
    return band_noise(n, lo, hi, np.exp(-(np.arange(n) / SR) / decay), seed=seed)


def fade(x: np.ndarray, a: float, b: float) -> np.ndarray:
    out = x.copy()
    na, nb = min(int(a * SR), len(out)), min(int(b * SR), len(out))
    if na > 0:
        out[:na] *= np.linspace(0.0, 1.0, na)
    if nb > 0:
        out[-nb:] *= np.linspace(1.0, 0.0, nb)
    return out


def _lead(x: np.ndarray) -> np.ndarray:
    return np.concatenate([np.zeros(n_of(_LEAD_S)), x])


def _hp_iir(x: np.ndarray, fc: float = 28.0) -> np.ndarray:
    alpha = 1.0 / (1.0 + 2 * np.pi * fc / SR)
    try:
        from scipy.signal import lfilter
        return lfilter([alpha, -alpha], [1.0, -alpha], x)
    except ImportError:
        y = np.empty_like(x)
        yp = xp = 0.0
        for i, s in enumerate(x):
            yp = alpha * yp + alpha * (s - xp)
            xp = s
            y[i] = yp
        return y


# ---- 17 Procedural Documentary & Motion Foley Cues ----
def whoosh(seed: int):
    n = n_of(0.55)
    return band_noise(n, sweep(300, 1400, n), sweep(1800, 6000, n), envelope([(0, 0), (0.45, 1), (1, 0)], n) ** 1.5, seed=seed, tilt=-0.4)


def pop(seed: int):
    n = n_of(0.18)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * sweep(260, 150, n) * t) * np.exp(-t / 0.035) * 0.8 + hit(n, 1200, 5000, 0.01, seed) * 0.25


def slide(seed: int):
    n = n_of(1.4)
    return band_noise(n, 250, 1800, envelope([(0, 0), (0.15, 0.8), (0.85, 0.8), (1, 0)], n), seed=seed, tilt=-0.6) * 0.8


def marker(seed: int):
    n = n_of(0.45)
    amp = envelope([(0, 0), (0.1, 0.9), (0.8, 0.8), (1, 0)], n) * (1 + 0.25 * np.sin(2 * np.pi * 23 * np.arange(n) / SR))
    return band_noise(n, 1800, 5200, amp, seed=seed, tilt=0.3) * 0.7


def pencil(seed: int, dur: float = 1.6):
    n = n_of(dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    stroke = np.abs(np.sin(np.pi * (7 + rng.uniform(-1.5, 1.5)) * t + rng.uniform(0, 3))) ** 0.6
    amp = stroke * (1 + 0.3 * np.sin(2 * np.pi * rng.uniform(13, 19) * t)) * envelope([(0, 0), (0.06, 1), (0.9, 0.85), (1, 0)], n)
    return band_noise(n, 2400, 8500, amp, seed=seed, tilt=0.2) * 0.55 + band_noise(n, 600, 1800, amp * 0.3, seed=seed + 1) * 0.3


def tick(seed: int):
    n = n_of(0.16)
    return _lead(band_noise(n, 2500, 9000, envelope([(0, 0), (0.1, 1), (0.35, 0.3), (0.45, 0.9), (1, 0)], n), seed=seed, tilt=0.2) * 0.7)


def snip(seed: int):
    rng = np.random.default_rng(seed)
    n = n_of(0.07)
    return _lead(tone(n, rng.uniform(2600, 3600), 0.006, (1.0, 1.52)) * 0.5 + hit(n, 3000, 10000, 0.004, seed) * 0.8)


def click(seed: int):
    n = n_of(0.11)
    out = np.zeros(n)
    a = hit(n_of(0.012), 2500, 9000, 0.0018, seed) + tone(n_of(0.012), 3400, 0.0015, (1.0,)) * 0.4
    out[:len(a)] += a
    b = hit(n_of(0.01), 2000, 7000, 0.0015, seed + 1) * 0.6
    s0 = n_of(0.075)
    if s0 + len(b) <= n:
        out[s0:s0 + len(b)] += b
    return _lead(out)


def stamp(seed: int):
    n = n_of(0.4)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * sweep(120, 55, n) * t) * np.exp(-t / 0.07) + hit(n, 400, 3500, 0.025, seed) * 0.8


def impact(seed: int):
    n = n_of(1.2)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * sweep(90, 42, n, 0.6) * t) * np.exp(-t / 0.35) + band_noise(n, 200, 2500, np.exp(-t / 0.12), seed=seed) * 0.35


def boom(seed: int):
    n = n_of(2.4)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * sweep(70, 30, n, 0.5) * t) * np.exp(-t / 0.8)
    return sub * 1.1 + hit(n, 500, 7000, 0.05, seed) * 0.5 + band_noise(n, 60, 400, np.exp(-t / 0.9), seed=seed + 3) * 0.4


def ticks(seed: int):
    n = n_of(1.4)
    out = np.zeros(n)
    rng = np.random.default_rng(seed)
    for at in np.cumsum(np.linspace(0.04, 0.11, 18)):
        s = n_of(float(at))
        if s >= n:
            break
        c = tone(n_of(0.03), 2400 + rng.uniform(-150, 150), 0.004, (1.0, 2.3))
        out[s:s + len(c)] += c[:n - s]
    return out * 0.8


def shimmer(seed: int):
    n = n_of(1.0)
    out = np.zeros(n)
    rng = np.random.default_rng(seed)
    for i in range(14):
        s = n_of(i * 0.05 + rng.uniform(0, 0.02))
        if s >= n:
            break
        c = tone(n_of(0.12), rng.uniform(1600, 3400), 0.03, (1.0, 2.0))
        out[s:s + len(c)] += c[:n - s] * 0.5
    return out


def drop(seed: int):
    n = n_of(0.6)
    whistle = np.sin(2 * np.pi * np.cumsum(sweep(900, 120, n, 0.7)) / SR) * envelope([(0, 0.2), (0.3, 1), (1, 0)], n)
    w = whoosh(seed)
    out = np.zeros(max(n, len(w)))
    out[:n] += whistle * 0.5
    out[:len(w)] += w * 0.5
    return out


def riser(seed: int, dur: float = 2.0):
    n = n_of(dur)
    t = np.arange(n) / SR
    env = (t / max(dur, 1e-6)) ** 2.4
    out = band_noise(n, sweep(250, 1800, n), sweep(1200, 9000, n), env, seed=seed) * 0.7
    out += np.sin(2 * np.pi * np.cumsum(sweep(70, 260, n, 1.4)) / SR) * env * 0.5
    ntail = n_of(0.02)
    if ntail < len(out):
        out[-ntail:] *= np.linspace(1.0, 0.0, ntail)
    return out


def heartbeat(seed: int):
    n = n_of(0.75)
    t = np.arange(n) / SR

    def thump(at: float, f0: float, amp: float):
        tt = np.clip(t - at, 0, None)
        return np.sin(2 * np.pi * sweep(f0, f0 * 0.55, n, 0.6) * tt) * np.exp(-tt / 0.09) * (t >= at) * amp

    return thump(0.02, 62, 1.0) + thump(0.24, 55, 0.7)


def clock(seed: int, dur: float = 4.0):
    n = n_of(dur)
    out = np.zeros(n)
    for k, at in enumerate(np.arange(0.02, max(0.1, dur - 0.05), 1.0)):
        s = n_of(float(at))
        if s >= n:
            break
        seg = hit(n_of(0.05), 1800 if k % 2 == 0 else 1300, 5200, 0.012, seed + k)
        out[s:s + len(seg)] += seg[:n - s] * 0.8
    return out


def whoosh_sub(seed: int, dur: float = 0.48):
    """earshot-calibrated pro motion whoosh: warm 35-145Hz anchor, falling spectral centroid (-2.3 oct), peak straddles cut."""
    n = n_of(dur)
    t = np.arange(n) / SR
    u = t / max(dur, 1e-6)
    swell = np.sin(np.pi * np.clip(u ** 0.85, 0.0, 1.0)) ** 1.4
    air = band_noise(n, sweep(420, 95, n, 0.7), sweep(2800, 480, n, 0.7), swell, seed=seed, tilt=-0.8) * 0.62
    sub = np.sin(2 * np.pi * np.cumsum(sweep(115, 42, n, 0.75)) / SR) * swell * 0.55
    return air + sub


def riser_stutter(seed: int, dur: float = 1.6):
    """earshot 3-layer pro riser: stutter-gated air (24ms->20ms), rising tone 1.4->6.2kHz, 55->190Hz sub drone."""
    n = n_of(dur)
    t = np.arange(n) / SR
    u = t / max(dur, 1e-6)
    concave = u ** 2.6
    # Accelerating stutter gate modulation (~41Hz -> 50Hz)
    gate_phase = np.cumsum(sweep(41.0, 50.0, n, 1.0) / SR)
    gate = 0.55 + 0.45 * np.where((gate_phase % 1.0) < 0.65, 1.0, 0.12)
    air = band_noise(n, sweep(300, 1800, n, 1.3), sweep(1400, 8200, n, 1.3), concave * gate, seed=seed) * 0.65
    tone = np.sin(2 * np.pi * np.cumsum(sweep(1400, 6200, n, 1.8)) / SR) * (concave ** 1.2) * 0.16
    drone = np.sin(2 * np.pi * np.cumsum(sweep(55, 190, n, 1.5)) / SR) * concave * 0.45
    return (air + tone + drone) * envelope([(0, 0), (0.985, 1), (1, 0)], n)


def impact_gated(seed: int, dur: float = 0.46):
    """earshot pro impact: 82->44Hz sub punch + crisp click transient + hard-gated tail cutout."""
    n = n_of(dur)
    t = np.arange(n) / SR
    gate = np.where(t < dur * 0.86, 1.0, np.clip((dur - t) / max(dur * 0.14, 1e-4), 0.0, 1.0))
    sub = np.sin(2 * np.pi * np.cumsum(sweep(88, 44, n, 0.45)) / SR) * np.exp(-t / 0.16) * 0.90
    transient = hit(n, 900, 4600, 0.012, seed) * 0.55
    body = band_noise(n, 70, 260, np.exp(-t / 0.11), seed=seed + 3, tilt=-0.7) * 0.45
    return (sub + transient + body) * gate


def pluck(seed: int, dur: float = 1.4, freq: float = 293.66):
    """Extended Karplus-Strong waveguide sting (D4=293.66Hz default): soft finger excitation + one-pole damping."""
    n = n_of(dur)
    rng = np.random.default_rng(seed)
    period = max(8, int(round(SR / max(55.0, min(freq, 1760.0)))))
    # Triangular plucked-string displacement + soft filtered noise burst
    exc = np.linspace(0.0, 1.0, period)
    mid = max(2, period // 4)
    exc[:mid] = np.linspace(0.0, 1.0, mid)
    exc[mid:] = np.linspace(1.0, 0.0, period - mid)
    noise = rng.uniform(-0.35, 0.35, period)
    ring = (exc * 0.65 + noise * 0.35).tolist()
    out = np.zeros(n, dtype=np.float64)
    prev = 0.0
    loss = 0.9965 if dur >= 1.0 else 0.992
    lp = 0.38
    buf_len = len(ring)
    for i in range(n):
        idx = i % buf_len
        cur = ring[idx]
        nxt = ring[(idx + 1) % buf_len]
        val = 0.5 * (cur + nxt)
        filtered = (1.0 - lp) * val + lp * prev
        prev = filtered
        sample = loss * filtered
        ring[idx] = sample
        out[i] = sample
    tail_n = min(n, n_of(0.06))
    if tail_n > 0:
        out[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)
    mx = float(np.max(np.abs(out)))
    return out / mx * 0.85 if mx > 1e-8 else out


SOUNDS = {
    "whoosh": whoosh, "whoosh_sub": whoosh_sub, "pop": pop, "slide": slide, "marker": marker,
    "pencil": pencil, "tick": tick, "snip": snip, "click": click,
    "stamp": stamp, "impact": impact, "impact_gated": impact_gated, "boom": boom, "ticks": ticks,
    "shimmer": shimmer, "drop": drop, "riser": riser, "riser_stutter": riser_stutter,
    "pluck": pluck, "heartbeat": heartbeat, "clock": clock,
}


def room_tone(total: float, spans) -> np.ndarray:
    n = n_of(total)
    gate = np.zeros(n)
    for a, b in spans:
        ia, ib = n_of(float(a)), min(n_of(float(b)), n)
        if ib <= ia:
            continue
        g = np.ones(ib - ia)
        fi, fo = min(n_of(1.2), len(g) // 3), min(n_of(0.4), len(g) // 3)
        if fi > 0:
            g[:fi] = np.linspace(0.0, 1.0, fi)
        if fo > 0:
            g[-fo:] = np.linspace(1.0, 0.0, fo)
        gate[ia:ib] = g
    return band_noise(n, 70, 420, np.ones(n), seed=77) * 0.3 * gate


class Bed:
    def __init__(self, duration: float):
        self.n = n_of(duration)
        self.buf = np.zeros((2, self.n), dtype=np.float64)

    def add(self, sig: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0):
        s = max(0, int(round(at * SR)))
        if s >= self.n or len(sig) == 0:
            return
        sig = fade(sig[:self.n - s], 0.02, 0.02)
        e = s + len(sig)
        self.buf[0, s:e] += sig * gain * np.sqrt((1.0 - pan) / 2.0) * np.sqrt(2.0)
        self.buf[1, s:e] += sig * gain * np.sqrt((1.0 + pan) / 2.0) * np.sqrt(2.0)

    def write_wav(self, out_path: Path, headroom_db: float = -1.5):
        a = self.buf
        for ch in range(2):
            a[ch] = _hp_iir(a[ch], 28.0)
        peak = float(np.max(np.abs(a)))
        if peak > 0:
            a = a / peak * (10.0 ** (headroom_db / 20.0))
        pcm = (a.T.reshape(-1) * 32767.0).astype(np.int16)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0",
             "-c:a", "pcm_s24le", str(out_path)],
            input=pcm.tobytes(),
            check=True,
        )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--list", action="store_true", help="List available procedural foley cue types")
    ap.add_argument("--cues", help="Path to cues JSON")
    ap.add_argument("--demo", choices=sorted(SOUNDS), help="Synthesize one standalone demo cue")
    ap.add_argument("--duration", type=float, default=None, help="Override total WAV duration (seconds)")
    ap.add_argument("--out", default="audio/sfx.wav", help="Output WAV path")
    args = ap.parse_args()

    if args.list:
        print("Available procedural foley cues:", ", ".join(sorted(SOUNDS)))
        return 0

    if args.demo:
        sig = SOUNDS[args.demo](seed=101)
        dur = args.duration or (len(sig) / SR + 0.15)
        bed = Bed(dur)
        bed.add(sig, 0.02, gain=1.0, pan=0.0)
        out = Path(args.out)
        bed.write_wav(out)
        print(f"Wrote demo cue '{args.demo}' -> {out} ({dur:.2f}s)")
        return 0

    if not args.cues:
        ap.error("Provide --cues <file.json>, --demo <cue>, or --list")

    raw = json.loads(Path(args.cues).read_text(encoding="utf-8"))
    if isinstance(raw, list):
        cue_list = raw
        total = args.duration or (max((c.get("t", 0.0) + c.get("dur", 1.5) for c in cue_list), default=5.0) + 1.0)
        rt = []
    else:
        cue_list = raw.get("cues", [])
        total = args.duration or float(raw.get("duration") or (max((c.get("t", 0.0) + c.get("dur", 1.5) for c in cue_list), default=5.0) + 1.0))
        rt = raw.get("room_tone", [])

    unknown = sorted({c["type"] for c in cue_list} - SOUNDS.keys())
    if unknown:
        print(f"Unknown cue kinds: {unknown}. Have: {sorted(SOUNDS)}", file=sys.stderr)
        return 2

    bed = Bed(total)
    for i, c in enumerate(cue_list):
        fn = SOUNDS[c["type"]]
        sig_params = inspect.signature(fn).parameters
        kw = {}
        if "dur" in c and "dur" in sig_params:
            kw["dur"] = float(c["dur"])
        if "freq" in c and "freq" in sig_params:
            kw["freq"] = float(c["freq"])
        bed.add(
            fn(seed=100 + i, **kw),
            max(float(c["t"]), 0.0),
            gain=float(c.get("gain", 1.0)),
            pan=float(c.get("pan", ((i * 37) % 11 - 5) / 25.0)),
        )
    if rt:
        bed.add(room_tone(total, rt), 0.0, gain=0.22, pan=0.0)

    out = Path(args.out)
    bed.write_wav(out)
    print(f"Synthesized SFX: {out} ({len(cue_list)} cues, {total:.2f}s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

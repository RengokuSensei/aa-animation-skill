#!/usr/bin/env python3
"""GPU VRAM & Pipeline Preflight Guardrail (inspired by neuregex/freefield doctor & vram-map).

Probes live NVIDIA GPU VRAM, system RAM, disk free space, and active render processes,
then emits concrete render/offload budgets for aa-animation-skill engines (including
the 4 GB GTX 1650 Max-Q local tier vs 24 GB+ / cloud Modal ComfyUI tiers).

Usage:
  python3 gpu_vram_guard.py
  python3 gpu_vram_guard.py --engine blender --json
  python3 gpu_vram_guard.py --engine comfy_ltx25 --variant lite
  python3 gpu_vram_guard.py --manifest scene_manifest.json
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

# Quantitative engine resource profiles (full vs freefield-style quantized lite / cloud tiers).
ENGINE_PROFILES = {
    "canvas2d": {"vram_gb": 0.4, "lite_gb": 0.4, "note": "HTML5 2D + StageCore / DiagramKit / CartoonRig"},
    "webgl2_depthshot": {"vram_gb": 0.6, "lite_gb": 0.5, "note": "WebGL2 2.5D depth parallax (<=2K plates on 4GB)"},
    "threejs": {"vram_gb": 1.2, "lite_gb": 0.8, "note": "Three.js instanced/shader cosmos (reduce DPR/instances in lite)"},
    "blender": {"vram_gb": 3.2, "lite_gb": 2.4, "note": "Blender 5.2+ EEVEE-Next <=32 samples / 2K-4K textures"},
    "comfy_moge_depth": {"vram_gb": 0.66, "lite_gb": 0.66, "note": "MoGe-2 depth/normal estimation (~0.66 GB, runs locally)"},
    "comfy_flux_klein": {"vram_gb": 11.6, "lite_gb": 5.3, "note": "FLUX 3 Klein / Qwen Image Edit (needs >=8-12 GB or RAM offload)"},
    "comfy_wan_camera": {"vram_gb": 15.3, "lite_gb": 9.1, "note": "Wan 2.2 Fun Camera (9.1 GB lite; offload >=12 GB / Modal)"},
    "comfy_ltx25": {"vram_gb": 27.3, "lite_gb": 17.8, "note": "LTX-2.5 video + Klein still (17.8 GB w4a8 lite; L40S/H100)"},
    "hf_kokoro_82m": {"vram_gb": 0.35, "lite_gb": 0.35, "note": "hexgrad/Kokoro-82M neural draft TTS (runs locally on 4GB/CPU)"},
    "hf_depth_anything_v2": {"vram_gb": 0.25, "lite_gb": 0.20, "note": "Depth-Anything-V2-Small monocular depth -> depthShot (local 4GB OK)"},
    "hf_whisperx_align": {"vram_gb": 2.4, "lite_gb": 1.6, "note": "m-bain/whisperX word-level alignment (fits 4GB in int8/small)"},
    "hf_chatterbox": {"vram_gb": 3.4, "lite_gb": 2.8, "note": "ResembleAI/chatterbox TTS (tight 4GB / CPU offload recommended)"},
    "hf_wan22_ti2v_5b": {"vram_gb": 10.5, "lite_gb": 6.8, "note": "QuantStack/Wan2.2-TI2V-5B-GGUF Q4 (>=8GB / cloud GPU)"},
    "hf_ace_step_15": {"vram_gb": 12.0, "lite_gb": 8.5, "note": "Comfy-Org/ACE-Step-1.5 music/audio gen (cloud / 12GB+ GPU)"},
    "hf_trellis2_3d": {"vram_gb": 16.0, "lite_gb": 16.0, "note": "microsoft/TRELLIS (>=16GB NVIDIA A100/A6000 verified; cloud only)"},
    "hf_hunyuan3d_2": {"vram_gb": 16.0, "lite_gb": 6.0, "note": "Tencent-Hunyuan/Hunyuan3D-2 (6GB shape only, 16GB shape+texture)"},
    "hf_partpacker": {"vram_gb": 24.0, "lite_gb": 16.0, "note": "NVlabs/PartPacker (RTX 3090/4090 verified; cloud/workstation)"},
    "hf_unirig": {"vram_gb": 16.0, "lite_gb": 12.0, "note": "VAST-AI-Research/UniRig auto-rigging (spconv CUDA; cloud)"},
    "hf_hy_motion": {"vram_gb": 16.0, "lite_gb": 10.0, "note": "Tencent-Hunyuan/HY-Motion-1.0 1.0B text2motion (cloud)"},
    "hf_hunyuanworld": {"vram_gb": 24.0, "lite_gb": 12.0, "note": "Tencent-Hunyuan/HunyuanWorld-1.0 (-lite quantized; cloud)"},
}


def probe_gpu() -> dict:
    """Query primary NVIDIA GPU via nvidia-smi."""
    if not shutil.which("nvidia-smi"):
        return {"present": False, "name": "none", "total_mb": 0, "free_mb": 0, "used_mb": 0}
    try:
        out = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=name,memory.total,memory.free,memory.used,driver_version", "--format=csv,noheader,nounits"],
            text=True,
            timeout=5,
        ).strip()
    except (subprocess.SubprocessError, OSError):
        return {"present": False, "name": "error", "total_mb": 0, "free_mb": 0, "used_mb": 0}
    if not out:
        return {"present": False, "name": "none", "total_mb": 0, "free_mb": 0, "used_mb": 0}
    parts = [p.strip() for p in out.splitlines()[0].split(",")]
    return {
        "present": True,
        "name": parts[0],
        "total_mb": int(parts[1]),
        "free_mb": int(parts[2]),
        "used_mb": int(parts[3]),
        "driver": parts[4] if len(parts) > 4 else "",
    }


def probe_memory_mb() -> dict:
    """Read MemTotal and MemAvailable from /proc/meminfo."""
    info = {}
    try:
        for line in Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
            if line.startswith(("MemTotal:", "MemAvailable:", "SwapFree:")):
                k, v = line.split(":", 1)
                info[k] = int(v.strip().split()[0]) // 1024
    except OSError:
        pass
    return {"total_mb": info.get("MemTotal", 0), "available_mb": info.get("MemAvailable", 0), "swap_free_mb": info.get("SwapFree", 0)}


def probe_stale_processes() -> list[dict]:
    """Check running render processes that may still occupy GPU/RAM."""
    hits = []
    seen = set()
    for target in ("blender", "comfy", "headless_shell"):
        try:
            out = subprocess.check_output(["pgrep", "-fa", target], text=True, timeout=3).splitlines()
        except subprocess.SubprocessError:
            continue
        for line in out:
            if "gpu_vram_guard.py" in line or "pgrep" in line or "crashpad_handler" in line or "blender-mcp" in line:
                continue
            pid_s, _, cmd = line.partition(" ")
            if pid_s.isdigit():
                pid = int(pid_s)
                if pid != os.getpid() and pid not in seen:
                    seen.add(pid)
                    hits.append({"tag": target, "pid": pid, "cmd": cmd[:110]})
    return hits


def classify_tier(total_mb: int) -> dict:
    """Map GPU VRAM size to safe local defaults."""
    gb = total_mb / 1024.0
    if total_mb == 0:
        return {"tier": "cpu_only", "max_tex_px": 2048, "eevee_samples": 16, "playwright_workers": 2, "shutter_subframes": 2}
    if gb <= 4.5:
        return {"tier": "micro_4gb", "max_tex_px": 2048, "eevee_samples": 24, "playwright_workers": 3, "shutter_subframes": 4}
    if gb <= 8.5:
        return {"tier": "mid_8gb", "max_tex_px": 4096, "eevee_samples": 32, "playwright_workers": 4, "shutter_subframes": 4}
    if gb <= 16.5:
        return {"tier": "workstation_16gb", "max_tex_px": 4096, "eevee_samples": 48, "playwright_workers": 6, "shutter_subframes": 6}
    return {"tier": "datacenter_24gb_plus", "max_tex_px": 8192, "eevee_samples": 64, "playwright_workers": 8, "shutter_subframes": 6}


def evaluate_engine(engine: str, variant: str, free_gb: float, total_gb: float) -> dict:
    """Determine whether an engine fits natively, needs lite mode, or should run on cloud GPU."""
    prof = ENGINE_PROFILES.get(engine)
    if not prof:
        raise ValueError(f"Unknown engine '{engine}'. Choose from: {', '.join(ENGINE_PROFILES)}")
    needed_gb = prof["lite_gb"] if variant == "lite" else prof["vram_gb"]
    fits_free = needed_gb <= max(0.0, free_gb - 0.35)
    fits_total = needed_gb <= max(0.0, total_gb - 0.5)
    lite_fits = prof["lite_gb"] <= max(0.0, total_gb - 0.5)

    if fits_free:
        route = "local_ok"
    elif fits_total:
        route = "evict_vram_first"
    elif variant == "full" and lite_fits:
        route = "switch_to_lite"
    else:
        route = "offload_cloud_gpu"
    return {"engine": engine, "variant": variant, "needed_gb": needed_gb, "full_gb": prof["vram_gb"], "lite_gb": prof["lite_gb"], "route": route, "note": prof["note"]}


def check_manifest(path: Path, free_gb: float, total_gb: float) -> dict:
    """Validate a freefield-style manifest.json scene budget against hardware."""
    data = json.loads(path.read_text(encoding="utf-8"))
    vram_cfg = data.get("vram") or {}
    peak_gb = float(vram_cfg.get("peak_gb") or 0.0)
    engine = str(data.get("engine") or "canvas2d")
    variant = str(data.get("variant") or ("lite" if total_gb <= 8.5 else "full"))
    eval_res = evaluate_engine(engine, variant, free_gb, total_gb) if engine in ENGINE_PROFILES else None
    manifest_ok = peak_gb <= max(total_gb - 0.4, 0.5) if peak_gb > 0 else True
    return {"manifest": str(path), "peak_gb": peak_gb, "fits_vram": manifest_ok, "engine_eval": eval_res}


def main() -> int:
    ap = argparse.ArgumentParser(description="Preflight NVIDIA VRAM, RAM, disk, and engine tier checks")
    ap.add_argument("--engine", choices=sorted(ENGINE_PROFILES), default=None, help="Check a specific rendering/AI engine")
    ap.add_argument("--variant", choices=("full", "lite"), default="lite", help="Quantized lite vs full model variant")
    ap.add_argument("--manifest", type=Path, default=None, help="Optional scene manifest JSON with engine/vram peak_gb")
    ap.add_argument("--disk-path", type=Path, default=Path.cwd(), help="Directory whose free disk space to check")
    ap.add_argument("--json", action="store_true", help="Emit JSON output")
    args = ap.parse_args()

    gpu = probe_gpu()
    mem = probe_memory_mb()
    disk = shutil.disk_usage(args.disk_path)
    tier = classify_tier(gpu["total_mb"])
    free_gb = gpu["free_mb"] / 1024.0
    total_gb = gpu["total_mb"] / 1024.0

    report = {
        "gpu": gpu,
        "tier": tier,
        "ram": mem,
        "disk_free_gb": round(disk.free / (1024 ** 3), 2),
        "stale_processes": probe_stale_processes(),
    }
    if args.engine:
        report["engine_eval"] = evaluate_engine(args.engine, args.variant, free_gb, total_gb)
    if args.manifest:
        report["manifest_eval"] = check_manifest(args.manifest, free_gb, total_gb)

    if args.json:
        print(json.dumps(report, indent=2))
        return 0

    print(f"GPU: {gpu['name']} | total={total_gb:.2f} GB free={free_gb:.2f} GB | tier={tier['tier']}")
    print(f"RAM: {mem['available_mb']} MB avail / {mem['total_mb']} MB total | Disk free: {report['disk_free_gb']} GB")
    print(f"Recommended limits: max_tex={tier['max_tex_px']}px, eevee={tier['eevee_samples']} samples, workers={tier['playwright_workers']}, shutter={tier['shutter_subframes']}")
    if report["stale_processes"]:
        print(f"Active background processes ({len(report['stale_processes'])}): " + ", ".join(f"{p['tag']}:{p['pid']}" for p in report["stale_processes"]))
    if "engine_eval" in report:
        ev = report["engine_eval"]
        print(f"Engine {ev['engine']} ({ev['variant']}): needs {ev['needed_gb']} GB -> route={ev['route']} ({ev['note']})")
    if "manifest_eval" in report:
        me = report["manifest_eval"]
        print(f"Manifest {me['manifest']}: peak_gb={me['peak_gb']} fits_vram={me['fits_vram']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

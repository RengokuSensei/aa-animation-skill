#!/usr/bin/env python3
"""Cross-Engine 3D Runtime & CAD Bridge for aa-animation-skill v4.0.

Probes availability and builds commands for:
  - Blender 5.2+ (Flatpak NVIDIA offload on Pop!_OS / Linux)
  - Sculta / Forma (pure-Rust / Node WASM watertight CSG CAD)
  - Hullyeah (mesh repair / QEM decimate / UV bake / convex hulls)
  - BoneDry (3D & 2D kinematics / skinning / XPBD cloth)
  - Jolteon (headless PBR / path-traced lookdev & 9-invariant oracle)

Usage:
  python3 cad_mesh_bridge.py --probe
  python3 cad_mesh_bridge.py --blender-cmd scene.py [--out frames/]
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

STUDIO_REPOS = Path.home() / "studio_repos" / "aa_animation_sources"


def find_runtime(binary: str, repo_dir: str | None = None, npm_bin: str | None = None) -> dict:
    """Locate native binary on PATH, local cargo target/release build, or Node WASM entrypoint."""
    on_path = shutil.which(binary)
    if on_path:
        return {"available": True, "mode": "native", "cmd": [on_path]}

    if repo_dir:
        base = STUDIO_REPOS / repo_dir
        cargo_bin = base / "target" / "release" / binary
        if cargo_bin.exists():
            return {"available": True, "mode": "cargo_release", "cmd": [str(cargo_bin)]}
        if npm_bin and shutil.which("node"):
            for sub in (Path("npm") / "bin" / npm_bin, Path("bin") / npm_bin):
                mjs = base / sub
                if mjs.exists():
                    return {"available": True, "mode": "node_wasm", "cmd": [shutil.which("node"), str(mjs)]}

    return {"available": False, "mode": "missing", "cmd": None}


def probe_all() -> dict:
    """Return installed runtime status across all 3D and CAD engines."""
    flatpak = shutil.which("flatpak")
    has_blender_fp = False
    if flatpak:
        res = subprocess.run([flatpak, "info", "org.blender.Blender"], capture_output=True)
        has_blender_fp = res.returncode == 0

    return {
        "blender": (
            {"available": True, "mode": "flatpak_nvidia" if Path("/dev/nvidia0").exists() else "flatpak", "app": "org.blender.Blender"}
            if has_blender_fp
            else find_runtime("blender")
        ),
        "sculta": find_runtime("sculta", "sculta", "sculta.mjs"),
        "forma": find_runtime("forma", "RayCodes_Forma", "forma.mjs"),
        "hullyeah": find_runtime("hullyeah", "hullyeah", "hullyeah.mjs"),
        "bonedry": find_runtime("bonedry", "bonedry", "bonedry.mjs"),
        "jolteon": find_runtime("jolteon", "jolteon-3d", "jolteon.mjs"),
    }


def blender_headless_cmd(script_path: Path, blend_file: Path | None = None, extra_args: list[str] | None = None) -> tuple[dict[str, str], list[str]]:
    """Build NVIDIA-offloaded Flatpak Blender headless command respecting GTX 1650 rules."""
    env = os.environ.copy()
    if Path("/dev/nvidia0").exists():
        env["__NV_PRIME_RENDER_OFFLOAD"] = "1"
        env["__GLX_VENDOR_LIBRARY_NAME"] = "nvidia"
    cmd = ["flatpak", "run", "org.blender.Blender", "-b"]
    if blend_file:
        cmd.append(str(blend_file))
    cmd.extend(["-P", str(script_path)])
    if extra_args:
        cmd.extend(["--", *extra_args])
    return env, cmd


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--probe", action="store_true", help="Print JSON status of installed 3D/CAD tools")
    ap.add_argument("--blender-cmd", type=Path, help="Print NVIDIA-offloaded Blender headless command for script.py")
    args = ap.parse_args()

    if args.blender_cmd:
        _, cmd = blender_headless_cmd(args.blender_cmd.resolve())
        print("__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia " + " ".join(f'"{c}"' if " " in c else c for c in cmd))
        return 0

    info = probe_all()
    print(json.dumps(info, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

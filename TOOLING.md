# Tooling & Machine Runtime Facts

Machine baseline verified for local rendering (read only when hitting GPU/encoder/runtime limits):

## 1. Graphics & VRAM Ceiling (GTX 1650 Mobile Max-Q, 4 GB VRAM)
- Run `python3 scripts/gpu_vram_guard.py --engine blender` (or `threejs`, `webgl2_depthshot`, `canvas2d`, `comfy_moge_depth`) before heavy runs.
- Limits enforced by `micro_4gb` tier: `max_tex_px = 2048`, `eevee_samples = 24`, `playwright_workers = 3`, `shutter_subframes = 4`, FFmpeg `-threads 10`.
- Terminate orphaned Blender processes (`pgrep blender`) cleanly after batch runs.

## 2. Headless Chromium WebGL & NVIDIA EGL
- `scripts/render_seek.py` automatically selects `/usr/share/glvnd/egl_vendor.d/10_nvidia.json` when `/dev/nvidia0` exists, falling back cleanly to `--swiftshader` CPU WebGL when headless without GPU.
- Pass `--shutter-subframes 4` only on fast motion scenes; `--workprint` (`640x360 @ 12fps`) and `--draft` (`960x540 @ 30fps`) skip subframes for fast iteration.

## 3. Blender 5.2+ Flatpak Invocation
- Blender is installed via Flatpak (`org.blender.Blender`), NOT as `blender` on bare `$PATH`.
- Generate the exact NVIDIA-offloaded command via `python3 3d/cad_mesh_bridge.py --blender-cmd scene.py`.
- Always pass `scripts/bpy_52_lint.py` before launching Blender (`ShaderNodeMix`, `CompositorNodeTree`, `ensure_channelbag`, `AgX` View Transform).

## 4. Broadcast H.264 / AAC Mastering & Checks
- Video: `libx264`, `yuv420p`, explicit `bt709` (`colorspace`, `color_primaries`, `color_trc`, `color_range=tv`), `+faststart`.
- Audio: `48000 Hz` stereo (`-14 LUFS`, True Peak `<= -1.0 dBFS`; `probe_mp4.sh` fails if encoded AAC True Peak exceeds `-0.2 dBFS`).
- Check shaders for unused uniforms before slow multi-frame renders; `ffmpeg -v error -xerror` decodes the full stream to catch corrupted packets.

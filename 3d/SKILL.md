---
name: aa-animation-3d
description: 3D production, CAD, conditioning, rigging, and real-time rendering router for aa-animation-skill v4.0 (Blender 5.2+, Three.js + physical CoC DoF/Bloom postprocessing, depthShot WebGL2 2.5D parallax, Sculta/Forma CAD, Hullyeah mesh repair, BoneDry kinematics, Jolteon PBR renderer).
---

# 3D Animation, CAD & Postprocessing Guide

Match each 3D task to the lightest tool that delivers real geometry, physical materials, and verifiable frames within the **GTX 1650 Mobile (4 GB VRAM)** envelope (`max_tex_px <= 2048`, EEVEE `16-32` samples).

## 1. Engine Router

| Task | Tool / Module | Workflow |
|---|---|---|
| **Hero astrophysical/optical 3D, volumetric beams, Blender scenes** | `lib/blender5/scene_core.py` + `anim_curves.py` | Lint scripts via `scripts/bpy_52_lint.py`. Always launch Flatpak Blender headless with `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia flatpak run org.blender.Blender -b ...`. Use `AgX` Medium High Contrast. |
| **Browser/seek(t) 3D cosmos, particles, procedural meshes + DoF** | `lib/vendor/three.module.min.js` + `3d/three_post.js` | Use `createPostPipeline` (`samples: 4`, physical Circle-of-Confusion bokeh DoF, luminance-threshold bloom, filmic grade/vignette). Call `post.setFocus(dist, aperture)` per shot. |
| **Animated 2.5D stills, archival photos, paintings with depth** | `lib/motion_engine/depthshot.js` | Pair image (`<=2048px`) + MoGe-2 depth map (`px/py/pz` dolly + 6-subframe shutter blur + water/energy masks + 3D sprites). |
| **Parametric mechanical CAD, enclosures, gears, threads, lofts** | `Sculta` / `Forma` (`3d/cad_mesh_bridge.py`) | Evaluates `Sculta-Pipe` / `Forma-Pipe` in ~5–17 ms with strict watertight guarantees (`WT=ok NM=0`) and exports `.glb`/`.step`/`.svg`/`.blend`. |
| **Repairing AI-generated or messy 3D scans** | `Hullyeah` (`3d/cad_mesh_bridge.py`) | Pipeline: `load() \| weld() \| repair_non_manifold() \| normalize() \| decimate() \| uv_pack() \| bake_maps() \| decompose()`. |
| **Mechanical / character / foliage rigging & RL kinematics** | `BoneDry` (`bonedry`) | Imports Forma/Hullyeah `.glb` (Z-up meters), rigs joints/closed-loops/cloth, runs swept CCD lint (`QUAT_FLIP`, `FOOT_SLIDE`), exports `.glb`/`.usda`/`.mjcf`. |
| **Ultra-fast headless PBR still/sheet verification** | `Jolteon` (`jolteon --strict`) | OpenPBR v1.1.2 + AgX + 9-invariant oracle (`clip=0`, `hero_vis=100%`, `Y_p50`) before heavy Blender renders. |

## 2. Check Which Local CAD/3D Runtimes Are Installed

```bash
python3 .agents/skills/aa-animation-skill/3d/cad_mesh_bridge.py --probe
```

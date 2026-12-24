---
name: aa-animation-3d
description: 3D production, CAD, conditioning, OpenIK rigging, articulated human actors, and real-time rendering router for aa-animation-skill v5.8 (Three.js + human_actor_3d.js + three_post.js CoC DoF/Bloom/ACES, Blender 5.2+ openik_rig.py, depthShot 2.5D, Sculta/Forma CAD, Hullyeah, BoneDry, Jolteon PBR).
---

# 3D Animation, CAD & Postprocessing Guide

Match each 3D task to the lightest tool that delivers real geometry, physical materials, and verifiable frames within the **GTX 1650 Mobile (4 GB VRAM)** envelope (`max_tex_px <= 2048`, EEVEE `16-32` samples).

## 1. Engine Router

| Task | Tool / Module | Workflow |
|---|---|---|
| **Hero astrophysical/optical 3D, volumetric beams, Blender scenes** | `lib/blender5/scene_core.py` + `anim_curves.py` | Lint scripts via `scripts/bpy_52_lint.py`. Always launch Flatpak Blender headless with `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia flatpak run org.blender.Blender -b ...`. Use `AgX` Medium High Contrast. |
| **Browser/seek(t) 3D workshops, cosmos, particles, procedural PBR + DoF** | `lib/vendor/three.module.min.js` + `3d/three_post.js` | Use `createPostPipeline` (**pass `samples: 0`** on headless Chromium NVIDIA EGL with `DepthTexture`!), physical CoC bokeh DoF, dual-pass bloom, ACES Filmic. Meet the **`threeJS.mp4` PBR craft bar**: procedural canvas albedo/roughness/bump maps, bevelled multi-part hardware (knobs/collars/screws/lenses), strong key + cool fill + rim + volumetric dust beam, and motivated multi-angle camera cuts. |
| **Articulated 3D human actors (OpenIK arms, blinks, tailored coats)** | `lib/three_kits/human_actor_3d.js` + `lib/motion_engine/openik_3d.js` | `buildHumanActor3D`, `solveArmWorldIK`, `animateHumanActor3D` — sculpted head/jaw/nose/spectacles, wool-sheen frock coat, waistcoat, cravat, brass buttons, coattail sway, feet locked at `y=0`, hands driven by `OpenIK3D.solveTwoBoneIK3D` world targets. See [`references/active-engine-wiring.md`](../references/active-engine-wiring.md) for the mandatory 3-line Active Engine Header! |
| **Animated 2.5D stills, archival photos, paintings with depth** | `lib/motion_engine/depthshot.js` | Pair image (`<=2048px`) + MoGe-2 depth map (`px/py/pz` dolly + 6-subframe shutter blur + water/energy masks + 3D sprites). |
| **Parametric mechanical CAD, enclosures, gears, threads, lofts** | `Sculta` / `Forma` (`3d/cad_mesh_bridge.py`) | Evaluates `Sculta-Pipe` / `Forma-Pipe` in ~5–17 ms with strict watertight guarantees (`WT=ok NM=0`) and exports `.glb`/`.step`/`.svg`/`.blend`. |
| **Repairing AI-generated or messy 3D scans** | `Hullyeah` (`3d/cad_mesh_bridge.py`) | Pipeline: `load() \| weld() \| repair_non_manifold() \| normalize() \| decimate() \| uv_pack() \| bake_maps() \| decompose()`. |
| **Mechanical / character / foliage rigging & RL kinematics** | `BoneDry` (`bonedry`), `lib/motion_engine/openik_3d.js`, `lib/blender5/openik_rig.py` | **Three.js / JS (`openik_3d.js`):** MIT port of `openik-unity` (`solveTwoBoneIK3D`, `solveFABRIK3D`, `solveCCD3D`, `solveMultiFABRIK3D`, Hinge & elliptical Ball-Socket swing/twist limits, `softenReach`). **Blender 5.2+ (`openik_rig.py`):** native `IK`/`LIMIT_LOCATION`/`TRACK_TO` + pure-Python `solve_fabrik_3d` baked via `ensure_channelbag`. **WASM (`BoneDry`):** SDLS IK, XPBD cloth, swept CCD lint. |
| **Ultra-fast headless PBR still/sheet verification** | `Jolteon` (`jolteon --strict`) | OpenPBR v1.1.2 + AgX + 9-invariant oracle (`clip=0`, `hero_vis=100%`, `Y_p50`) before heavy Blender renders. |
| **2D Inked Characters Inside Colorful 3D Worlds** | `mromidev/claude-animated-shorts` (Three.js pattern) | Flat bean-head/inked 2D character cards placed in ink-lined painted 3D sets with DoF backgrounds — huge charm on a `4 GB` laptop GPU. |
| **Blender Speed & Audit Rules (`keep-warm`)** | `awesomeguy2323/keep-warm` + `ahujasid/mcp-for-blender` | Use **closed-form shader haze/glow** (avoid noisy sampled volumetrics), disable emission light-sampling on fog/haze cards, use camera-adaptive mesh tessellation, and verify geometry clearances/foot-planting on every frame before final render. |
| **Procedural 3D Lookdev & Postprocessing Reference** | `petergpt/cpp-3d-styles` · `pmndrs/react-postprocessing` · `three.quarks` | Study shader aesthetics & particle emitters; offline-render via `3d/three_post.js` (no external CDN needed). |
| **Cloud/High-VRAM Generative 3D & Auto-Rigging** | [`references/huggingface-models.md`](../references/huggingface-models.md) | `TRELLIS` (`>=16GB`), `Hunyuan3D-2` (`6/16GB`), `PartPacker` (`3090/4090`), `UniRig`, `Puppeteer`, `HY-Motion-1.0`, `HunyuanWorld-1.0`, `Pixal3D`, `sam-3d-objects` — **offload to cloud**, never force onto `4 GB` GTX 1650. |

## 2. Check Which Local CAD/3D Runtimes Are Installed

```bash
python3 .agents/skills/aa-animation-skill/3d/cad_mesh_bridge.py --probe
```

---
name: aa-animation-3d
description: 3D production, CAD, OpenIK rigging, `accum_post.js` linear-float rendering, Blender 5.2+ Cycles presets/traps, `cpp-3d-styles` (630 pure-CPU C++ recipes), 10-step procedural realism, and 10 material-native code styles for aa-animation-skill v6.3.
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
| **Hero multi-sample AA / true DoF / shutter blur / flat print (`v6.3`)** | [`lib/three_kits/accum_post.js`](../lib/three_kits/accum_post.js) + [`material-styles-and-realism.md`](../references/material-styles-and-realism.md) | MIT port of `krisuuu2/code-animation-skill` `accum.js` (configurable `width/height`, zero CDN). Linear 32-bit float accumulation, Halton AA, lens aperture DoF, true shutter blur, 6-level bloom, `mode: 0` flat woodblock print / `mode: 1` ACES! Use `3d/three_post.js` for fast 5-min chunks, `accum_post.js` for hero shots. |
| **Zero-asset realistic planetary terrains & 10 material styles (`v6.3`)** | [`references/material-styles-and-realism.md`](../references/material-styles-and-realism.md) | `krisuuu2` 10-step Three.js checklist (ridged+fBm displacement, separate vertical cliffs, slope/height shader, planar Fresnel water, localized mist) + `Living Woodblock`, `Light Painting` (magnetic fields!), `Blown Glass` (`Khronos PBR Neutral`), `Clockwork Macro`, **Blender 5.2 Cycles presets + 7 traps**! |
| **Low-VRAM Cycles Hero Benchmark & Preset (`v6.4`)** | [`references/low-vram-cycles-recipe.md`](../references/low-vram-cycles-recipe.md) | Measured **`Colab T4` vs `GTX 1650 4 GB`**: `OPTIX+GPU OIDN` (`2.7s/f` T4) vs **`CUDA+CPU OIDN` (`6.8s/f` local, `23%` faster!)**, `610.7 MB` Blender peak VRAM, `persistent_data=True`, Blender `5.3.0` compositor break! |
| **Sandwiched WebGL cutaway globes & isometric cores (`v6.1`)** | [`references/anatomy-isometric-machines.md`](../references/anatomy-isometric-machines.md) | `wheresryan22/anatomy` `raptor-engine` shader sandwich — live GLSL plasma/core sandwiched between crisp SVG isometric shells! |
| **Procedural C++ 3D pure-CPU lane & `check_bones.cpp` (`v6.2`)** | [`references/cpp-3d-styles-playbook.md`](../references/cpp-3d-styles-playbook.md) | `petergpt/cpp-3d-styles` (MIT, `141 MB` offline, `g++ 13.3.0`): **630 searchable styles** (`styles.py`), 16 films, **`check_bones.cpp`** rigid-bone drift check (`1%` threshold), 8 directing/motion/optics laws (no flat 2D cutouts pretending to be 3D!). |
| **Cloud/High-VRAM Generative 3D & Auto-Rigging** | [`references/huggingface-models.md`](../references/huggingface-models.md) | `TRELLIS`, `Hunyuan3D-2`, `PartPacker`, `UniRig`, `Puppeteer`, `HY-Motion-1.0`, `HunyuanWorld-1.0`, `Pixal3D`, `sam-3d-objects` — **offload to `Kaggle 30h/wk GPU` or `Colab T4`**, never force onto `4 GB` GTX 1650! |

## 2. Check Which Local CAD/3D Runtimes Are Installed

```bash
python3 .agents/skills/aa-animation-skill/3d/cad_mesh_bridge.py --probe
```

- **Cross-Module Links:** Story/scene briefs from [`../story/SKILL.md`](../story/SKILL.md) · 2D overlays/rig companions in [`../2d/SKILL.md`](../2d/SKILL.md) · Engine & raymarch recipes in [`engine-recipes.md`](../references/engine-recipes.md) & [`style-recipes.md`](../references/style-recipes.md) · Mobile/Termux pure-CPU C++ lane in [`../references/android-termux-lite.md`](../references/android-termux-lite.md) · Mandatory pre/post gates in [`../qc/SKILL.md`](../qc/SKILL.md) (`check_bones.cpp` + `ROUNDS.md` + motion burst!).

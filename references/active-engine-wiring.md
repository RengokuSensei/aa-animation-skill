# Active Engine Wiring & Tool-Usage Honesty Matrix (`v5.8`)

> **Why this file exists (2026-12-24 honest audit):**
> Having 68 repos cloned on disk means **zero** unless a film actually imports and runs the right engine! During EP02 Act 1 v3, we built `openik_3d.js` and had `Three.js`, `three_post.js`, `threejs-human.js`, `CharAI`, `shutter`, and `dynamic-article` sitting right on disk — yet rendered flat 2D rectangle-torso `CharRig` figures inside Canvas 2D!
> **Never repeat that.** Before writing any new scene, explicitly declare **3+ executable modules** from Tier A below.

---

## Tier A — Actually Imported & Executable Right Inside This Skill

| Engine / Module | Path | Best Shot Type | Status After `v5.8` |
|---|---|---|---|
| **Three.js + Physical CoC DoF / Bloom / ACES** | `lib/vendor/three.module.min.js` + `3d/three_post.js` | **Hero workshops, rooms, hardware, optics, space, cosmic shots** *(like `threeJS.mp4`!)* | **Wired & used** in EP02 Act 1 `0–20s` prototype! |
| **Articulated 3D Human Actor + OpenIK Arms** | `lib/three_kits/human_actor_3d.js` + `lib/motion_engine/openik_3d.js` | Scientists/people reaching for prisms, instruments, knobs, walking in 3D lit rooms | **NEW in `v5.8` — replaces flat boxy 2D characters in 3D scenes!** |
| **12-Stage Cosmic Lifecycle Kit** | `lib/three_kits/cosmic_lifecycle.js` | Star birth → giant → onion shells → supernova → black hole | **Wired & verified** (`v5.4` trailer) |
| **Blender 5.2+ + OpenIK Rigging** | `lib/blender5/{scene_core,anim_curves,openik_rig}.py` | Heavy photoreal stills, complex mechanical/cloth renders | **Wired (`bpy_52_lint: CLEAN`)** |
| **Legacy 2D `CharRig` (Canvas)** | `lib/motion_engine/character/` | **Simple quick storyboards / lightweight diagrams only** — *do NOT use boxy vests for flagship hero films!* | Superseded by **`human_actor_3d.js` (3D)** & **`CharAI` (2D)** |
| **StageCore / DiagramKit / depthShot / p5.brush** | `lib/motion_engine/` + `2d/p5_brush_bridge.js` | Clean vector diagrams, 2.5D depth parallax photos, watercolor openers | Wired |
| **Render + QC Stack** | `scripts/{render_seek,style_gallery,build_sfx,probe_mp4,flash_check,motion_audit,slop_lint,contact_sheet}.py/.sh` | All deterministic renders & broadcast gates | Always active |

---

## Tier B — Ready-to-Call Local Repo Engines (`/home/aditya/studio_repos/aa_animation_sources/`)

| Repo | Executable Entry Point | When to Pull It In |
|---|---|---|
| **`CharAI`** (`riponcm/CharAI`, Apache-2.0, `153M`) | `dist/char.js` + `<char-stage>` + `.char` scripts | **Flagship 2D side-view human characters!** Hair/scarf physics, lip sync, hugs, handovers, moods — *much* better than flat `CharRig` boxes! |
| **`shutter`** (`shutter-motion/shutter`, MIT) | `templates/{1..5}-*.html` (`window.renderAt(t)`) | Copy 6-blade iris shutter, optical blade wipes & Z-depth peel transitions between beats |
| **`dynamic-article`** (`parkavenue9639/dynamic-article`) | `window.seek(t)` editorial SVG templates | Scientific papers (Saha 1920, Payne 1925, Asplund 2021) where prose highlights lock to diagram nodes |
| **`ai-3d-animator-skill`** (`matinsizen/...`, MIT) | `examples/{human,cat,jet,robot,car}/threejs-*.js` & `blender-*.py` | Drop-in procedural 3D starter models + 14 art-style material bibles |
| **`three-quarks`** (`Alchemist0823/three.quarks`) | GPU particle emitter library | Sparks, flames, solar wind, nebula dust bursts inside Three.js |
| **`bonedry`** (`wrong-nebula/bonedry`) | Rust/WASM (`3d/cad_mesh_bridge.py`) | Complex 2D/3D IK, XPBD cloth & collision lint |
| **`effectcraft`** | Rust/browser compositor (`308` effects) | Post-compositing & expression effects |
| **`motion-prompts`** | `600` prompts + `10` runnable HTML templates | Transition/HUD choreography reference |

---

## Tier C — Reference Playbooks (Rules Distilled, Not Directly Imported)
`animate` (`craft.md`, Mute Test, `360px` check), `animation-styles` (`39` Remotion chai styles), `stick-figure-shorts` (act-out-every-idea, no card walls), `The-Pelican-Test` (shared-rig border crossings), `grokbot-animation-anatomy` (192-ray morph, 120 Hz springs, sphere eyes), `drawn-by-code` (sparse skills/docs), `VibeFilming`, `riso-windowseat`, `animaJS`, `blender-procedural-animation-skill`, `html-anime`.

---

## Pre-Scene Check (Mandatory Before Coding Any Flagship Shot)
Write a 3-line **Active Engine Header** in your plan:
```text
Hero Engine: Three.js + three_post.js (CoC DoF + bloom + ACES)
Characters:  lib/three_kits/human_actor_3d.js + openik_3d.js (NO boxy 2D vests!)
Real Media:  Deutsches Museum prisms + NASA SDO/eclipse text-free loops
```
Also note the **`threeJS.mp4` PBR Craft Bar**: procedural canvas albedo/roughness/bump maps (woodgrain, plaster, brushed brass, panel seams), **multi-part bevelled hardware** (screws, collars, brackets, lenses), strong key + cool fill + rim light, volumetric dust beam, and **motivated multi-angle camera cuts** (wide establish → hero IK action → ray track → macro loupe close-up).

---
name: aa-animation-skill
description: >-
  AA Animation Skill — Code-backed, quality-gated multi-engine production skill
  for documentary films, scientific visualizations, interactive isometric/diagram
  explainers, 2D character stories, physics simulations, and broadcast 1080p BT.709
  MP4 delivery. Routes every shot cleanly across Blender 5.x, HTML/Canvas/Three.js,
  WebGL2 2.5D depthShot parallax, isometric DiagramKit, cartoon/whiteboard rigs,
  Manim, and procedural FFT foley synthesis + automated flash/motion/MP4 audits.
  Use when scripting, storyboarding, animating, rendering, sound-designing, or
  reviewing any code-driven video or explainer.
---

# AA Animation Skill (7-Engine Code-to-Film Production System)

Produce broadcast-grade, narration-locked, physically honest animations using deterministic code engines and real QC measurements — **never raw primitive placeholders, static bullet slides, or uninspected renders**.
**A script that exits 0 is NOT a finished video. The rendered pixels, motion curves, cut seams, and audio mix are the product.**

## 1. The 8-Engine Production Router

Never force one renderer to do another engine's job. Always run `scripts/gpu_vram_guard.py` before heavy 3D/AI passes, and pick the engine per shot from the **Shot Table**:

| Shot Need | Engine & Bundled Library | When to Use |
|---|---|---|
| **Cinematic 3D, planets, spacecraft, real light transport** | **Blender 5.2+ (`lib/blender5/`)** | Celestial bodies, physical cutaway lighting, atmospheric terminator rims (`setup_terminator_rim`), **Footage as Light** projected texture beams |
| **Animated 2.5D archival/AI stills** | **WebGL2 `depthshot.js`** | Photo/plate + depth map (`px/py/pz` true dolly parallax, 6-subframe shutter blur, water/energy masks, flying depth sprites) |
| **2D characters, chalkboards & storybook scenes** | **`cartoon_rig.js` + `stage_core.js`** | Illustrated cel-shaded scientists, expressions, speech bounce, procedural props (~20+ fps, zero 3D render overhead) |
| **Isometric instruments, circuits & statecharts** | **`diagram_kit.js` + `stage_core.js`** | 4-tone isometric apparatus, signal-trace paths, live `tabular-nums` readouts (`"The physical structure IS the explanation"`) |
| **3D particles, GLSL shaders, interactive cosmos** | **Three.js + `stage_core.js`** | Expanding galaxies, cosmic webs, instanced physics/fields rendered deterministically via `window.seek(t)` |
| **Equations, orbital derivations & vector proofs** | **Manim / SVG `drawPolylineProgress`** | Transparent equation derivations and vector proofs composited cleanly over backgrounds |
| **Beat sync, procedural foley, mix & master QC** | **`build_sfx.py` + `extract_audio_slice.py` + FFmpeg/Kdenlive** | Zero-sample 48 kHz procedural SFX, BPM/drop sync, `-14 LUFS` loudnorm, `flash_check.py`, `motion_audit.py`, `probe_mp4.sh` |
| **Open-weights ComfyUI stills, MoGe-2 depth & relighting** | **ComfyUI / `freefield` schema + `gpu_vram_guard.py`** | Local `0.66 GB` MoGe-2 depth maps (`depthshot.js` input) or offloaded `lite` FLUX/Wan/LTX-2.5 plates gated by live GPU VRAM |

**Core Craft Rules:**
- **Frame 0 Is the Poster:** Never open on black; Frame `0` must be a clean, legible, composed visual (`YAVG > 6.0`).
- **One Subject, Zero Slop:** Fill `60–80%` of usable frame height/width; never ship dark-box bullet slides or unmotivated neon-purple/cyan glows. Pick one palette per film (`StageCore.LOOKS`: `wall`, `slate`, `charcoal`, `paper`, `studio`, `blueprint`, `night`).
- **Log-Space Zoom + Vector Law Seams:** Always interpolate zoom in log space (`StageCore.logZoom`) and preserve axis, direction sign, and velocity across continuous cuts (`cutTheCurveExit/Entry`, `zoomThroughExit/Entry`).

---

## 2. The 5-Stage Quality-Gated Pipeline

### Stage 1: Measure Audio Clock, BPM Grid & Six-Layer Shot Table
1. Slice the audio stem and detect pauses, word timestamps, BPM, and drops before keyframing:
   ```bash
   python3 .agents/skills/aa-animation-skill/scripts/extract_audio_slice.py \
     audio.mp3 --start S --end E --out slice.wav --analyze --beats --json-out timing.json
   ```
2. Establish **Three Clocks** (*story time*, *screen time*, *BPM/rhythm grid*), one Motion Personality (`references/motion-grammar.md`), and a 6-layer **Shot Table** (Subject/blocking, shot size, angle/height, lens/focus, sealed move, pacing/holds + scale reference & 180-deg screen direction).

### Stage 2: Proof the Riskiest Shot & Inspect Stills
- Proof your hardest transition or shader first, then render key timestamp stills (`--stills`) and a contact sheet (`--sheet`).
- Visually inspect every still (`read_file`): `>= 56px` primary titles, `>= 32px` labels, `StageCore.fitMonospacePx()` for code, clear subtitle band (`y=930..1045` at 1080p), zero overlap.

### Stage 3: Build Modular Scenes + Early Rhythm Workprint
- **HTML / Three.js / depthShot / DiagramKit:** Expose `window.seek(t)`, `window.FPS`, `window.DUR`, `window.READY`, and `window.LAYOUT`. Use `StageCore.mulberry32` (never `Math.random()`). Keep continuous living motion active (`<= 3.0s` frozen stretch limit).
- **Render a fast end-to-end Workprint first** (`640x360 @ 12fps` with synced audio):
  ```bash
  python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --workprint --render out/workprint.mp4 --audio slice.wav
  ```
- **Blender 5.2+:** Use `scene_core` (`setup_eevee`, `setup_cycles`, `setup_bloom`, `add_distance_haze`, `mix_color_node`, `setup_terminator_rim`, `mesh_from_arrays`) and `anim_curves` (`monotone_cubic`, `spring`, `drift`, `bake_channel`). Always pass `scripts/bpy_52_lint.py` before launching Blender.

### Stage 4: Draft Render, Flash/Motion Audits & Adversarial Review
```bash
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --layout-check
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --draft --render out/draft.mp4 --audio slice.wav
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --sheet out/contact.png --every 2.0
python3 .agents/skills/aa-animation-skill/scripts/flash_check.py out/draft.mp4
python3 .agents/skills/aa-animation-skill/scripts/motion_audit.py out/draft.mp4
```
Run the *"Look, Name, Change"* audit on Frame 0, final frame, both sides of every cut, fastest motion, and phone readability. Fix root causes (geometry/timing numbers, never camera workarounds).

### Stage 5: Procedural Foley, Full 1080p Shutter-Blur Master & Broadcast QC
1. Synthesize clean 48 kHz action-locked foley (`whoosh`, `stamp`, `impact`, `boom`, `riser`, `shimmer`, `clock`, `room_tone`):
   ```bash
   python3 .agents/skills/aa-animation-skill/scripts/build_sfx.py --cues sfx_cues.json --out audio/sfx.wav
   ```
2. Mix voice + SFX + ducked music (`-14 LUFS`, True Peak `<= -1.3 dBTP`).
3. Render `1920x1080` BT.709 TV-range MP4 (add `--shutter-subframes 4` for fast camera motion blur):
   ```bash
   python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --shutter-subframes 4 --render out/final.mp4 --audio mix.m4a --workers 3
   python3 .agents/skills/aa-animation-skill/scripts/flash_check.py out/final.mp4
   python3 .agents/skills/aa-animation-skill/scripts/motion_audit.py out/final.mp4
   python3 .agents/skills/aa-animation-skill/scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png
   bash .agents/skills/aa-animation-skill/scripts/probe_mp4.sh out/final.mp4 1920x1080 30
   ```

---

## 3. References & Script Index

- `lib/motion_engine/stage_core.js` — Deterministic PRNG, 7 `LOOKS`, Vector Law transitions, `logZoom`, `beatGrid`/`beatPunch`, `fitMonospacePx`, `formatCounter`, `claimBox`/`placeFree`.
- `lib/motion_engine/depthshot.js` — WebGL2 2.5D depth-parallax camera (`px/py/pz`, water/sway/energy masks, sprites).
- `lib/motion_engine/diagram_kit.js` — Isometric 4-tone instrumentation, cylindrical parts, animated signal traces, diagram cards.
- `lib/motion_engine/cartoon_rig.js` — Articulated 2D cartoon scientists, painterly cosmos, chalkboards, props.
- `lib/motion_engine/doodle_rig.js` — Hand-drawn tapered ink strokes, clipped woodcut hatching & sequential pen curves (`anidoodle` pattern).
- `lib/blender5/` — `scene_core.py` & `anim_curves.py` (Blender 5.2/5.3 channelbag/AgX, `CompositorNodeTree`, `build_gn_tree`, `audit_mesh_integrity`).
- `scripts/` — `gpu_vram_guard.py`, `extract_audio_slice.py` (`--whisperx`), `render_seek.py`, `build_sfx.py`, `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `bpy_52_lint.py`, `probe_mp4.sh`, `contact_sheet.sh`, `check_upstream_repos.py`.
- `references/` — `motion-grammar.md`, `style-recipes.md`, `huggingface-models.md`, `camera-and-story.md`, `engine-recipes.md`, `director-pattern.md`, `upstream_watchlist.json`.

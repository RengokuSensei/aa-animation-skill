---
name: upsc-documentary-animation
description: >-
  Code-backed, quality-gated animation production skill for UPSC documentary films,
  scientific explainers, and cosmic/3D motion graphics. Routes each shot to the
  right engine (Blender 5.3+ with scene_core & channelbag anim_curves, Three.js,
  HTML/Canvas stage_core.js + Playwright render_seek.py, Remotion, Manim, FFmpeg/Kdenlive),
  enforces the Vector Law for seamless cuts, measured narration sync, anti-slop
  craft bans, automated layout/motion audits, and mandatory contact-sheet QC.
  Use when creating, directing, scripting, rendering, or reviewing any video,
  scene, or animation in this project.
---

# UPSC Documentary & Scientific Animation Engine

Produce broadcast-grade, scientifically honest, narration-locked animations using real ported code modules — **never half-baked scripts or text-slide templates**.
**A script that exits 0 is NOT a finished video. The rendered pixels, motion, edit, and sound are the product.**

## 1. The 5-Engine Production Router

Never force one tool to do another tool's job. Pick the engine per shot from the **Shot Table**:

| Shot Need | Engine & Code Library | When to Use |
|---|---|---|
| **Cinematic 3D, planets, spacecraft, SDF forms** | **Blender 5.3 + `lib/blender5/`** | Stars, nebula, Earth, spacecraft (`jwst.glb`), physical props, closed-form shader haze |
| **Cartoon scientists, storybook worlds & props** | **Canvas `cartoon_rig.js` + `stage_core.js`** | Illustrated Kurzgesagt-style scientists (blinking, expressions, 2-bone arms), cosmic balloons, Holmdel Horn Antenna, pigeons, vintage CRT TV (~20+ fps, zero Blender CPU overload) |
| **3D particles, GLSL shaders, interactive cosmos** | **Three.js + `lib/motion_engine/stage_core.js`** | Expanding galaxy fields, primeval-atom/spacetime grids, cosmic web via `seek(t)` + GPU offload |
| **Archival docs, Ken Burns photos, SVG plots, kinetic type** | **HTML/Canvas `stage_core.js` + `scripts/render_seek.py`** | Historical portraits, newspaper headlines, `v = H0 d` plots, timelines, PYQ cards |
| **Equations, vector fields, geometry proofs** | **Manim (CE) / SVG `drawPolylineProgress`** | Mathematical derivations, orbital proofs (use SVG draw-on if Manim not installed) |
| **Real astrophysical / volumetric datasets** | **`yt` / ParaView / NASA SVS / ESA** | Authentic observational maps (`Planck CMBR`, `JWST`, `ALMA HL Tau`) |
| **Audio mix, sync, color & final export** | **FFmpeg + Kdenlive + Audacity** | Stem slicing, `-14 LUFS` loudnorm, BT.709 H.264 export, multi-track edit |

**Anti-"Programmer Art" & Anti-Slide Guardrails:**
- Never build complex models from raw `bpy.ops.mesh.primitive_*` with neon emission.
- Never replace visual storytelling with dark-box bullet slides (`Zone I` vs `Zone II`). Every spoken entity/concept must appear **visually** (real archival photo, 3D/WebGL cosmic simulation, animated graph, or physical metaphor) filling `60-80%` of the frame!

---

## 2. The 5-Stage Quality-Gated Pipeline

### Stage 1: Measured Audio Clock & Shot Table
1. **Measure Audio First:** Slice the exact narration stem and extract pause/word timestamps before setting keyframes:
   ```bash
   python3 .agents/skills/upsc-documentary-animation/scripts/extract_audio_slice.py \
     audio.mp3 --start S --end E --out slice.wav --analyze --json-out timing.json
   ```
2. **Lock the Brief:** Aspect (`1920x1080`), fps (`30` HTML/Three.js, `24` Blender), **1 Motion Personality** & subject-derived palette (max 1 accent color).
3. **Shot Table + Vector Ledger:** Map every spoken beat: `time range | exact spoken line | visual action (what the viewer SEES) | engine | camera & framing | start -> end | exit/entry Vector Law | sound cue`.

### Stage 2: Design Before Coding (Mandatory Style-Frame Gate)
- Render static style frames at key timestamps (`--stills` in `render_seek.py` or single-frame Blender EEVEE) and tile into a contact sheet.
- Inspect every frame with `read_file` for silhouette, `60-80%` hero scale, zero text-collision, `>= 56px` titles / `>= 32px` labels, and clear subtitle band (`y=930..1045`).
- **Stop for visual verification** before rendering full motion.

### Stage 3: Build Modular, Deterministic Scenes
- **HTML / Three.js (`stage_core.js`):**
  - Expose `window.seek(t)`, `window.FPS`, `window.DUR`, `window.READY`, and `window.LAYOUT`.
  - Use `StageCore.mulberry32` (never `Math.random()`), `StageCore.cutTheCurveExit/Entry` (partial ~12% travel `230px`, matched velocity, mid-motion cut), `zoomThroughExit/Entry` / `inverseZoomExit/Entry` (Z scale-sign matched), `nudgeCurve` (`10%/65%/25%`), and `claimBox()` for collision checks.
  - Keep a continuous verb action alive on every beat (never frozen `> 3.0s`), with `0.5-1.0s` (`15-30f`) settle holds after key info lands.
- **Blender 5.3 (`lib/blender5/`):**
  - Import `scene_core` (`setup_eevee`, `setup_cycles`, `setup_bloom`, `add_distance_haze`, `mesh_from_arrays`, `by_type`) and `anim_curves` (`Clip.monotone_cubic`, `Clip.spring`, `Clip.drift`, `bake_channel` via 5.x channelbags).
  - Run `bpy_52_lint.py` before launching Blender, pass `--python-exit-code 1`, and use NVIDIA prime offload (`__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia`).

### Stage 4: Automated Audits & Draft Preview
1. **Layout Collision Check** (HTML/Three.js):
   ```bash
   python3 .agents/skills/upsc-documentary-animation/scripts/render_seek.py scene.html --layout-check
   ```
2. **Draft Render & Contact Sheet:**
   ```bash
   python3 .agents/skills/upsc-documentary-animation/scripts/render_seek.py scene.html --render out/draft.mp4 --audio slice.wav --draft
   python3 .agents/skills/upsc-documentary-animation/scripts/render_seek.py scene.html --sheet out/contact.png --every 2.0
   ```
3. **Motion Audit (catches frozen stretches `>3s` & black frames):**
   ```bash
   python3 .agents/skills/upsc-documentary-animation/scripts/motion_audit.py out/draft.mp4
   ```
4. **Adversarial 4-Bullet Pixel Audit** on `out/contact.png` + key stills before full 1080p render.

### Stage 5: Full Render, Foley Sound & Broadcast QC
1. Render full `1920x1080` BT.709 TV-range MP4 (`--crf 16`).
2. Layer real-world foley SFX (shutter, paper, mechanical switch, subtle whoosh, deep cosmic swell) on exact action timestamps — **never synthetic game bleeps**. Mix at `-14 LUFS`, ducked `-9 dB` under narration.
3. Run `probe_mp4.sh out/final.mp4 1920x1080 30` and `motion_audit.py out/final.mp4`.

---

## 3. Hard Aesthetic Bans (Zero-Slop Rules)
- **No default bullet-slide cards** or `Zone I / Zone II` summary lists.
- **No unmotivated dark-navy + neon purple/cyan glow** or gradient-filled headings.
- **No corner chrome** (`01 / 05`, `Step 2`, fake telemetry) unless explicitly part of a documentary frame.
- **No linear discrete motion**; use `easeOutCubic`, `easeOutPower4`, `monotone_cubic`, or spring physics.
- **No unverified facts**; label archival vs simulation vs artist impression honestly (`[HISTORICAL]`, `[SIMULATION]`, `[REAL OBSERVATION]`, `[ILLUSTRATION]`).

## 4. Bundled Library & Scripts
- `lib/blender5/scene_core.py` — Blender 5.x EEVEE/Cycles/AgX, CompositorNodeTree bloom, closed-form shader haze, `foreach_set` mesh builder.
- `lib/blender5/anim_curves.py` — Fritsch-Carlson monotone splines, 2nd-order springs, moving holds, Blender 5.x channelbag baking.
- `lib/motion_engine/stage_core.js` — Deterministic PRNG, Vector Law transitions, `nudgeCurve`, `claimBox`/`placeFree`, Ken Burns archival cards, polyline draw-on.
- `lib/motion_engine/cartoon_rig.js` — Articulated 2D cel-shaded cartoon scientists, painterly storybook skies/hills/chalkboards, cosmic balloons, Holmdel Horn Antenna, pigeons, CRT TV.
- `scripts/render_seek.py` — Python Playwright + NVIDIA ANGLE GL (SwiftShader fallback) deterministic stills, contact sheets, layout collision check, and parallel FFmpeg BT.709 MP4 renderer.
- `scripts/motion_audit.py` — Automated frozen-frame (`>3s`), black-frame, and cut-spike detector.
- `scripts/extract_audio_slice.py` — Exact audio slicer + pause/Whisper speech timestamp analyzer.
- `scripts/bpy_52_lint.py` — 22-rule Blender 5.2/5.3 AST/token static linter.
- `scripts/check_upstream_repos.py` & `references/upstream_watchlist.json` — Weekly upstream repo tracker checking all watched motion/3D/science repositories via GitHub API.
- `scripts/contact_sheet.sh` & `scripts/probe_mp4.sh` — FFmpeg contact sheets & MP4 broadcast assertions.
- `references/motion-grammar.md` & `references/engine-recipes.md` — Detailed easing/Vector Law/Blender/FFmpeg reference.
- `references/director-pattern.md` — 4-rule director checklist (Disney movement, single-key chiaroscuro lighting, hero/close-up/wide camera variety, action-locked sound) for both `16:9` documentary scenes and `9:16` self-contained Shorts/HTML.

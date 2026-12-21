# AA Animation Skill (`aa-animation-skill` v5.2)

A local-first, quality-gated, multi-engine **code-to-film studio skill** for continuous procedural WebGL2 3D raymarched films, Blender 5.2+ 3D scenes, `p5.brush` painterly 2D, isometric/exploded diagrams, `depthShot.js` 2.5D parallax, local `Kokoro-82M` word-timed narration + `earshot` procedural foley, and broadcast `1920×1080` BT.709 H.264 MP4 delivery — engineered to run safely inside **`4 GB` laptop VRAM**.

---

## Showcase Trailer (`1080p24` Unified One-Take · Pure Code GLSL)

[![Forged in Iron — Unified One-Take 3D GLSL Simulation](assets/trailer_v52_preview.webp)](https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.2.0/forged_in_iron_unified_1080p24.mp4)

- **Watch / Download Full `1080p24` Master (`72.625s`, `40.1 MiB`, `h264`, `yuv420p`, `bt709`, `+faststart`, `aac 48 kHz`, `-14.3 LUFS`, `+20.3 dB` VO/bed):** https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.2.0/forged_in_iron_unified_1080p24.mp4
- **What It Proves (100% Pure Code · Zero Gemini Images · Zero Cuts):**
  1. **Volumetric Nebula Collapse → Protostar Ignition** (`0.0–5.3s`)
  2. **Boiling Convective Main-Sequence Star** + opposing gravity/fusion vectors (`5.3–10.4s`)
  3. **Live Star + AME2020 Binding-Energy Curve (`Fe-56` Wall)** (`10.4–22.0s`)
  4. **True 3D CSG Wedge Cutaway** peeling open 7 concentric spinning shells (`H → He → C → Ne → O → Si → Fe-56`) with 3D-projected lip-locked leaders (`22.0–35.6s`)
  5. **Iron Core Implosion → Turbulent Rayleigh-Taylor Supernova Rebound** + `24 fps` speedlines & `Au`/`Pt`/`U` tags (`35.6–46.2s`)
  6. **Hollow Remnant → Pulsar & Orbiting `NS–NS` Merger (`GW170817`)** (`46.2–59.8s`)
  7. **True Curved-Ray Schwarzschild Black Hole** (`96` adaptive geodesic steps, exact plane-crossing Keplerian disk, Doppler photon ring at `b_crit = 2.58 × Rₛ`, `59.8–72.6s`)
- **Verified QC Metrics:** `motion_audit`: **`0.0%` still ratio**, **`0.00s` longest frozen span** (only jumps at ignition & supernova) · `slop_lint`: **PASS** (`indigo_slop=0.0%`) · `probe_mp4`: **PASS** (`BT.709`, zero black segments, `I=-14.3 LUFS`, `TP=-1.4 dBFS`) · `flash_check`: flags **only** the intentional 2-frame supernova rebound flash (`38.208–38.250s`).
- **Honest Craft Notes:** This single-file pure-GLSL build is a huge leap over static AI-plate slideshows, though there is still room to push higher: denser curl-advected nebula self-shadowing, richer organic cosmic SFX beds, and custom editorial display fonts. (Re-encoded for fast web streaming at `crf 24` `+faststart` — down from `189 MiB` archival `crf 17` to `40.1 MiB` with identical `1080p24` `BT.709` framing and `-14.3 LUFS` audio.)

---

## Core Laws (`v5.2` — Learned the Hard Way)

> **1. Permanent 3-Gate Studio Law**
> - **Gate 1 — Ask Color Mode First:** *B&W Chiaroscuro Ink + 1 Accent Color (`1–5%`: `mono_crimson` / `mono_amber` / `mono_cyan`)* **OR** *Normal Full-Color* — before generating trial images or code renders.
> - **Gate 2 — Show Preview Stills First:** Render keyframes of every major beat/stage via `scripts/style_gallery.py`.
> - **Gate 3 — Render Video ONLY After Approval:** Never run a full MP4 render until the user approves the preview stills (or signs off on tweaks).
>
> **2. Engine-Truth Rule (`v5.2`)**
> Static AI images + `depthShot.js` 2.5D parallax + dark cuts read as **photo slideshows**, not real transformation. Pick the engine that actually matches the verb in the story:
> - *"forms, collapses, peels open, orbits, morphs, bends light"* → **Unified One-Take Raymarched GLSL** or **Blender 5.2+ 3D**
> - *"explains a diagram, equation, timeline, or archive"* → **DiagramKit / Manim / Vox Collage / `Option C · Mix`** (art plates + zero-typo code overlays)

---

## How to Get the Best Results From This Repository

### 1. Choose the Right Engine Matrix

| Story Goal | Best Engine in This Repo | Why It Wins | Avoid |
|---|---|---|---|
| **Continuous physical transformation** (star → supernova → black hole, cell division, fluid/orbit journey) | **One-Take WebGL2 GLSL Raymarch** ([`references/engine-recipes.md §7`](references/engine-recipes.md)) | Zero cuts, true 3D morphing, `0%` frozen frames, `~3.5 min` @ `1080p24` on `4 GB` VRAM | Static Gemini plates + parallax slides |
| **Detailed hard-surface / cinematic 3D world** (planets, instruments, lighting, depth of field) | **Blender 5.2+ EEVEE** (`lib/blender5/`) or **Three.js + `three_post.js`** | True PBR shadows, beveled geometry, editable `.blend`, `AgX` tone-mapping | Heavy Cycles volumetrics on `4 GB` VRAM |
| **Multi-concept documentary explainer / scientific poster beats** | **`Option C · Mix`** (wordless art plates + `depthShot.js` + crisp code labels/plots) | Museum-grade illustration *plus* zero-typo verified formulas & graphs | Letting image generators spell text/equations |
| **Mechanisms, pipelines, proofs & math** | **`DiagramKit` (`2:1` exploded)**, **SVG**, or **`Manim`** | Instant clarity, step-by-step causality | Noisy atmospheric fog hiding anatomy |
| **Hand-drawn / character / editorial stories** | **`p5.brush v3.3.2`**, **`DoodleRig`/`CartoonRig`** (`12 fps` on-twos), **`Vox` collage** | Warmth, silhouette acting, paper texture | Generic dark-purple card decks |

### 2. Install Once

Clone directly into your workspace's agent skills directory (or globally under `~/.gemini/skills/`):

```bash
git clone https://github.com/RengokuSensei/aa-animation-skill.git .agents/skills/aa-animation-skill
```

**Required local tools:**
- **Python `3.10+`** with `numpy`, `scipy`, `pillow`, `playwright` (`python3 -m playwright install chromium`)
- **`ffmpeg` & `ffprobe`** (`6.x` or `7.x` on `PATH`)
- **Optional:** Blender `5.2+` (3D scenes), local **Kokoro-82M ONNX** (`narrate.py` for millisecond phoneme/word timings), `faster-whisper` (external voice alignment), `manim` (math overlays).

### 3. Best-Practice Prompt Templates (Copy & Paste)

**A. Continuous One-Take Physics Film (Zero Cuts · Pure GLSL):**
```text
Using aa-animation-skill (v5.2 Engine-Truth Rule), build a 60–75s ONE-TAKE, zero-cut
1920x1080 WebGL2 GLSL raymarched film showing [X transforming into Y -> Z].
No AI stills, no dip-to-black slides. Use B&W chiaroscuro ink + 1 accent hue (1–5%).
Lock every morph and minimal 3D-projected label to Kokoro-82M word timings, follow the
3-Gate Law (show keyframes of every stage first via style_gallery.py), run --workprint
+ motion_audit before final 1080p render, and finish with all 4 QC gates.
```

**B. Illustrated Documentary Explainer (`Option C · Mix`):**
```text
Using aa-animation-skill, create a 4-beat scientific explainer on [TOPIC].
Ask color mode first (Gate 1), generate wordless plates paired with exact verified
code diagrams/equations (zero AI-rendered text), animate subtle depthShot.js parallax,
and stop at Gate 2 with style_gallery.py stills for approval before rendering video.
```

**C. Blender 5.2+ EEVEE 3D Shot (`4 GB` VRAM Safe):**
```text
Using aa-animation-skill (lib/blender5/), build a 16-sample EEVEE AgX 3D shot of
[SUBJECT]. Run gpu_vram_guard.py and bpy_52_lint.py first, use bevels + closed-form
shader haze (no heavy raymarched volumes), render a single preview still (Gate 2),
and render resumable PNGs via NVIDIA offload only after approval.
```

### 4. Recommended CLI Workflow (Full Quality Loop)

```bash
# 0. Preflight hardware & VRAM budget
python3 scripts/gpu_vram_guard.py --engine webgl2_depthshot   # or: --engine blender

# 1. Generate or analyze timed audio FIRST (locks every visual morph to spoken words)
python3 scripts/extract_audio_slice.py voice.mp3 --start 0 --end 60 --out audio/slice.wav --analyze --beats --json-out timing.json
python3 scripts/build_sfx.py --cues cues.json --out audio/sfx.wav

# 2. Gate 2 — Render stage keyframes + pack contact sheet (STOP for user approval!)
python3 scripts/render_seek.py scene.html --layout-check
python3 scripts/render_seek.py scene.html --stills 0.5,8.5,29.8,38.8,67.0 --out-dir out/stills
python3 scripts/style_gallery.py --item "01 · Nebula" out/stills/still_00_t0.50s.png --item "02 · Star" out/stills/still_01_t8.50s.png --out out/gallery.png

# 3. Fast rhythm workprint (catches frozen spans >3s in ~15–25s before full render!)
python3 scripts/render_seek.py scene.html --workprint --workers 3 --render out/workprint.mp4 --audio audio/mix.m4a
python3 scripts/motion_audit.py out/workprint.mp4

# 4. Final 1080p BT.709 master (--crf 21–23 for compact web size; --crf 17–18 for archival master)
python3 scripts/render_seek.py scene.html --shutter-subframes 2 --workers 3 --crf 22 --render out/final.mp4 --audio audio/mix.m4a

# 5. Mandatory 4-Gate Post-Render QC (+ inspect decoded PNGs with your eyes!)
python3 scripts/flash_check.py out/final.mp4
python3 scripts/motion_audit.py out/final.mp4
python3 scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png
bash scripts/probe_mp4.sh out/final.mp4 1920x1080 24
```

> **Pro tip for Linux / NVIDIA:** `render_seek.py` auto-enables headless EGL offload (`libEGL_nvidia.so.0`) when `/dev/nvidia0` exists. For Blender Flatpak use:
> `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia flatpak run org.blender.Blender -b --factory-startup scene.blend -P render.py --python-exit-code 1`

> **Pro tip for audio:** Aim for **`-14 LUFS` integrated**, **`True Peak ≤ -1.0 dBFS`**, and **`VO / bed margin ≥ +12 dB`** (use a brief `0.15–0.4s` music breath drop before hero reveals and shift musical mode with lighting temperature, e.g. `D minor → D major`).

---

## Organized Repository Map (`v5.2`)

| Path | Capability |
|---|---|
| [`SKILL.md`](SKILL.md) | Top-level router, 3-Gate Studio Law, **Engine-Truth Rule** & Craft Floors |
| [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) | 7-Phase master production plan & `4 GB` VRAM compute budget |
| [`story/`](story/SKILL.md) · [`2d/`](2d/SKILL.md) · [`3d/`](3d/SKILL.md) | Domain playbooks (`p5.brush`, `DoodleRig`, `CartoonRig`, `DiagramKit`, `Blender 5.2+`, `Three.js`, `depthShot`) |
| [`audio/`](audio/SKILL.md) · [`qc/`](qc/SKILL.md) | `Kokoro-82M` timed narration, `build_sfx.py` (`21` procedural cues), `flash_check`, `motion_audit`, `slop_lint`, `probe_mp4` |
| [`scripts/gpu_vram_guard.py`](scripts/gpu_vram_guard.py) | Live VRAM/RAM/disk tier router (local `4 GB` vs. quantized `lite` vs. cloud) |
| [`scripts/style_gallery.py`](scripts/style_gallery.py) | Contact-sheet picker for Gate 2 visual approval |
| [`scripts/consult_freellmapi.py`](scripts/consult_freellmapi.py) | Budgeted `2–4` model second-opinion client for `freellmapi.service` ([rules & shortlist](references/freellmapi-consultation.md)) |
| [`scripts/render_seek.py`](scripts/render_seek.py) | Deterministic Playwright capture (`--layout-check`, `--stills`, `--workprint`, `--shutter-subframes`) |
| [`lib/motion_engine/`](lib/motion_engine/) | `stage_core.js`, `depthshot.js`, `diagram_kit.js`, `cartoon_rig.js`, `doodle_rig.js` |
| [`lib/blender5/`](lib/blender5/) | Blender 5.2/5.3 `scene_core.py` (`AgX`, terminator rim, haze) & `anim_curves.py` |
| [`references/engine-recipes.md`](references/engine-recipes.md) | Copy-paste recipes — **incl. §7 Unified One-Take Raymarched GLSL (CSG cutaway + curved-ray Black Hole)** |
| [`references/huggingface-models.md`](references/huggingface-models.md) | Local `4 GB` vs. cloud `6–24+ GB` open-weights model matrix |
| [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | CC0/PDM/CC-BY media search & downloader with auto `CREDITS.md` |

---

## Automated Ecosystem Tracking

A weekly GitHub Action ([`.github/workflows/weekly-upstream-watch.yml`](.github/workflows/weekly-upstream-watch.yml)) monitors upstream open-source animation and rendering repos in [`references/upstream_watchlist.json`](references/upstream_watchlist.json) and updates [`UPSTREAM_WATCH_REPORT.md`](UPSTREAM_WATCH_REPORT.md):

```bash
python3 scripts/check_upstream_repos.py --write-state --md-report UPSTREAM_WATCH_REPORT.md
```

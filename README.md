# AA Animation Skill (`aa-animation-skill` v5.1)

A code-backed, domain-organized, quality-gated AI video & scientific animation studio skill for documentaries, painterly 2D illustration, Vox paper-collage explainers, isometric & exploded engineering schematics, 2D character stories & 2D-in-3D shorts, Three.js CoC DoF / WebGL2 `depthShot` visuals, Blender 5.x 3D sequences, pure-Rust CAD/mesh workflows, local Kokoro timed TTS + `earshot`-calibrated foley, and broadcast `1920x1080` BT.709 H.264 MP4 delivery.

---

## Organized Architecture (`v5.1`)

> **Permanent 3-Gate Studio Law:** (1) **Always ask Color Mode first** — *B&W chiaroscuro ink + 1 accent color (`1–5%`: `mono_crimson`, `mono_amber`, `mono_cyan`)* **vs.** *Normal Full-Color* — before generating trial images. (2) **Always show rendered preview images** of every major beat (via `scripts/style_gallery.py`). (3) **Wait for approval** before rendering any full video. Default visual engine: **Option C · Mix** (illustrated plates + `depthShot.js` 2.5D parallax + crisp code scientific overlays) paired with **Option B** full-bleed atmospheric beats.

Structured with **progressive disclosure** (`SKILL.md` lean router -> domain guides) and **hardware-safe execution** for `4 GB` laptop GPUs + cloud offload:

- [`SKILL.md`](SKILL.md) — Lean top-level domain router & 6 Non-Negotiable Craft Floors (incl. **Image-Approval-First Law**)
- [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) — **7-Phase Master Production Plan**: Asset/Hardware Preflight -> Fact-Check & Anti-Algorithm -> **3-Engine Image Bake-Off (`A` Pure Code GLSL · `B` Hybrid Nano Banana + `depthShot` · `C` Mix: Illustrated Art + Crisp Code Physics Diagrams)** -> Audio/Voice Lock -> `4 GB` Laptop-Safe Budget -> QC & Shorts Repurposing
- [`story/`](story/SKILL.md) — Story, Fact-Check, Director & Choreography (`toon-story`, `vox-director` A/B/C-roll + bake-off, `manim-composer`, `antialgorithm`, `bang-motion` Anti-PPT, `claude-shorts`, `html-anime`, `claude-animated-shorts`)
- [`TOOLING.md`](TOOLING.md) — Hardware (`GTX 1650 4GB VRAM`), Flatpak NVIDIA offload, FFmpeg BT.709 & AAC headroom rules
- [`2d/`](2d/SKILL.md) — `p5.brush` (`v3.3.2` standalone painterly engine + `2d/p5_brush_bridge.js`), `DoodleRig` (12 fps animate-on-twos cel + 30 fps camera), `CartoonRig`, `DiagramKit`, Exploded Axonometric SVG, `Visualize`, `Manim`, `BoneDry` 2D, `Remotion` skills, `ClaudeAnimationBase`, and [`video-system/toon`](2d/toon_reel_bridge.md)
- [`3d/`](3d/SKILL.md) — `Blender 5.2+` (`lib/blender5/` + `keep-warm` closed-form shader haze & contact audit), `Three.js` + `3d/three_post.js`, `claude-animated-shorts` (2D-in-3D), `depthShot` 2.5D, `Sculta`/`Forma`, `Hullyeah`, `BoneDry`, `Jolteon` (`3d/cad_mesh_bridge.py`)
- [`audio/`](audio/SKILL.md) — `build_sfx.py` (`21` procedural SFX incl. `whoosh_sub`, `riser_stutter`, `impact_gated`, Karplus-Strong `pluck`), `moment_finder.py --fine` (luma + chroma), local Kokoro ONNX timed TTS (`~/work/video-system/audio/narrate.py`), `VoiceStudio` (AGPL-3.0), `WhisperX`, `keep-warm` harmonic key-shift
- [`qc/`](qc/SKILL.md) — `render_seek.py` (`--layout-check` + `readcheck`), `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh`, mechanical Anti-PPT check, *Look-Name-Change* loop
- [`sourcing/`](sourcing/openverse_fetch.py) — Openverse CC0/PDM/CC-BY media & audio search/downloader + `CREDITS.md`, plus `freefield` & Cloud `6–24+ GB` 3D/motion tier (`references/huggingface-models.md`, `gpu_vram_guard.py`)
- [`scripts/style_gallery.py`](scripts/style_gallery.py) — Packs 2–6 candidate code/Gemini/Nano Banana style previews into one visual picker PNG
- [`lib/`](lib/) & [`scripts/`](scripts/) — Backward-compatible runtime core (`stage_core.js`, `depthshot.js`, `diagram_kit.js`, `cartoon_rig.js`, `doodle_rig.js`, `blender5/`, `vendor/brush.js`, `vendor/three.module.min.js`) — **91** repos tracked in [`references/upstream_watchlist.json`](references/upstream_watchlist.json)

---

## Official Showcase Trailer (`1080p30`, with Sound)

[![AA Animation Skill v5 Showcase Trailer](assets/trailer_v5_preview.webp)](https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.0.0/AA_SKILL_TRAILER_V5_1080P.mp4)

- **Watch / Download Full `1080p30` Master (with Kokoro-82M Voice & Sound, `31.8s`, `18.1 MiB`, `-14.6 LUFS`, `+12.1 dB` VO/bed):** https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.0.0/AA_SKILL_TRAILER_V5_1080P.mp4
- **Engines Demonstrated:** `p5.brush v3.3.2` Watercolor & Ink -> `2:1` Exploded Stack + Live Damped Spring Curve (`y(t) = e⁻²·¹ᵗ sin(ωt)`) -> WebGL2 `depthShot.js` 2.5D Parallax Dolly -> `Sculta` CAD + `three_post.js` Physical CoC Bokeh + `2D-in-3D` Billboarded Scientist (`D minor → D major` warm flare at `15.68s`) -> **Blender 5.3.0 EEVEE** (`126` frames, `16 smp`, `AgX`, `4 GB VRAM`) -> `CartoonRig`/`DoodleRig` `12 fps` Animate-On-Twos over `30 fps` Thin-Lens Camera -> Real 16-Band FFT Spectrum + Karplus-Strong `D4-F#4-A4-D5` `pluck` (`readcheck`, `flash_check`, `motion_audit`, `slop_lint`, `probe_mp4` Passed)

---

## How to Use

### 1. Install Into Your Project or Agent Harness

Drop this folder into `.agents/skills/aa-animation-skill` inside your workspace (or `~/.gemini/skills/aa-animation-skill` globally):

```bash
git clone https://github.com/RengokuSensei/aa-animation-skill.git .agents/skills/aa-animation-skill
```

**Core Dependencies (Local Rendering & Audio Synthesis):**
- **Python `3.10+`** with `numpy`, `scipy`, `pillow`, and `playwright` (+ Playwright Chromium installed once via `python3 -m playwright install chromium`)
- **`ffmpeg` & `ffprobe`** (`6.x` or `7.x` on `PATH`)
- **Optional Upgrades (for specialized shots):** Blender `5.2+` (3D scenes), `librosa` (advanced musical onset tracking; otherwise `numpy` fallback runs automatically), `faster-whisper` (word-level voice alignment), `manim` (vector math overlays).

---

### 2. Using via Prompt (Antigravity / Claude Code / Codex / `aa`)

Ask your coding agent to build from this skill using concrete story, timing, and engine intent:

```text
Using aa-animation-skill, build a 45-second 16:9 scientific explainer on how stellar
nuclear fusion balances gravity. Slice voiceover from audio/vo.mp3, check BPM/pauses,
render stills and a workprint first, synthesize procedural SFX cues, audit flashes and
motion continuity, and export a 1920x1080 BT.709 MP4.
```

The agent automatically follows the **5-Stage Quality-Gated Pipeline**:
1. **Measure Timing First:** Runs `extract_audio_slice.py --analyze --beats` to lock animations to real voice pauses and musical beat grids.
2. **Stills & Layout Gate:** Renders key timestamps (`--stills`) + `--layout-check` to catch text overlaps or dark Frame-0 thumbnails before batch rendering.
3. **Fast Rhythm Workprint:** Exports a `640x360 @ 12fps` workprint with audio so you approve flow before spending minutes rendering 1080p.
4. **Automated Audits:** Runs `flash_check.py`, `motion_audit.py`, and `bpy_52_lint.py` (for Blender scripts) to detect accidental white flashes, frozen stretches `>3s`, or deprecated Blender 5.x calls.
5. **Procedural Foley & Final Master:** Generates clean 48 kHz WAV cues via `build_sfx.py`, mixes to `-14 LUFS`, renders `1920x1080` (`--shutter-subframes 4` when fast camera motion needs blur), and verifies with `probe_mp4.sh`.

---

### 3. Direct CLI Workflow (Step-by-Step Commands)

#### Step 0 — Preflight GPU VRAM & Engine Budget (`freefield`-inspired Guard)
```bash
python3 scripts/gpu_vram_guard.py --engine blender
python3 scripts/gpu_vram_guard.py --engine comfy_moge_depth --variant lite
```

#### Step A — Slice Narration & Detect Pauses + BPM Beats
```bash
python3 scripts/extract_audio_slice.py input.mp3 \
  --start 0.0 --end 45.0 --out out/slice.wav \
  --analyze --beats --json-out out/timing.json
```

#### Step B — Check Scene Layout & Frame-0 Poster Before Rendering
Every HTML/Canvas/Three.js scene implements `window.seek(t)` (`window.FPS`, `window.DUR`, `window.READY`, optional `window.LAYOUT`) and loads helper libraries from `lib/motion_engine/`:
```bash
python3 scripts/render_seek.py scene.html --layout-check
python3 scripts/render_seek.py scene.html --stills 0,4.5,12.0 --out-dir out/stills
python3 scripts/render_seek.py scene.html --sheet out/contact.png --every 2.0
```

#### Step C — Workprint -> Draft -> Final 1080p Render
```bash
# Fast end-to-end workprint (640x360 @ 12fps) to verify rhythm & audio sync
python3 scripts/render_seek.py scene.html --workprint --render out/workprint.mp4 --audio out/slice.wav

# Half-res draft (960x540 @ 30fps)
python3 scripts/render_seek.py scene.html --draft --render out/draft.mp4 --audio out/slice.wav --workers 3

# Full 1080p BT.709 master with optional 4-subframe 180-deg shutter motion blur
python3 scripts/render_seek.py scene.html --shutter-subframes 4 --render out/final.mp4 --audio out/mix.m4a --workers 3
```
> Note: On Linux machines with NVIDIA GPUs (`/dev/nvidia0`), `render_seek.py` automatically configures headless EGL offload (`libEGL_nvidia.so.0`), falling back to `--swiftshader` CPU WebGL when running headless without GPU access. Pass `--swiftshader` explicitly to force software rendering.

#### Step D — Zero-Sample Procedural Foley SFX
Create a `cues.json` timeline (`{"duration": 45.0, "room_tone": [[0, 45]], "cues": [{"type": "whoosh", "t": 1.2}, {"type": "boom", "t": 12.4}]}`):
```bash
python3 scripts/build_sfx.py --list
python3 scripts/build_sfx.py --cues cues.json --out audio/sfx.wav
```
Mix narration + SFX + ducked music to `-14 LUFS`:
```bash
ffmpeg -y -i narration.wav -i music.mp3 -i audio/sfx.wav -filter_complex \
  "[1:a]volume=-11dB[bg];[2:a]volume=-4dB[fx];[0:a][bg][fx]amix=inputs=3:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.3:LRA=11[aout]" \
  -map "[aout]" -c:a aac -b:a 256k out/mix.m4a
```

#### Step E — Blender 5.x Linting & Headless GPU Render
Always lint `.py` scene builders before running Blender:
```bash
python3 scripts/bpy_52_lint.py scene_builder.py
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia \
  flatpak run org.blender.Blender -b --factory-startup scene.blend -P render.py --python-exit-code 1
```

#### Step F — Quality-Control & Anti-Slop Gates (Mandatory Before Publishing)
```bash
python3 scripts/flash_check.py out/final.mp4
python3 scripts/motion_audit.py out/final.mp4
python3 scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png
bash scripts/probe_mp4.sh out/final.mp4 1920x1080 30
```

---

## Included Engine Modules & References

| Path | Capability |
|---|---|
| [`SKILL.md`](SKILL.md) | 8-Engine Production Router, 5-Stage Pipeline & Anti-Slop Rules |
| [`scripts/gpu_vram_guard.py`](scripts/gpu_vram_guard.py) | Live NVIDIA VRAM, RAM, disk, quantized `lite` ComfyUI & Hugging Face model tier router |
| [`scripts/slop_lint.py`](scripts/slop_lint.py) | Anti-Slop Gates (`G2/G3/G5` debug chrome, indigo-purple pixel detector & precut seam strips) |
| [`scripts/extract_audio_slice.py`](scripts/extract_audio_slice.py) | Precision FFmpeg WAV slicing + pauses + BPM/drop grid + `--whisperx` forced alignment |
| [`lib/motion_engine/stage_core.js`](lib/motion_engine/stage_core.js) | Seeded `mulberry32`, 7 editorial `LOOKS`, `logZoom`, `beatGrid`/`beatPunch`, Vector Law cut transitions, collision guards (`claimBox`/`placeFree`), Ken Burns plates, tabular counters |
| [`lib/motion_engine/depthshot.js`](lib/motion_engine/depthshot.js) | WebGL2 2.5D depth-parallax still camera (true dolly `pz`, water shimmer, sway, energy line pulses, depth sprites) |
| [`lib/motion_engine/diagram_kit.js`](lib/motion_engine/diagram_kit.js) | Isometric 4-tone mechanical/scientific projector, cylinders, animated signal traces & framed diagram plates |
| [`lib/motion_engine/cartoon_rig.js`](lib/motion_engine/cartoon_rig.js) | Articulated 2D cel-shaded cartoon scientists & storybook props |
| [`lib/motion_engine/doodle_rig.js`](lib/motion_engine/doodle_rig.js) | Hand-drawn tapered calligraphic strokes, clipped pen/woodcut hatching & sequential drawing engine |
| [`lib/blender5/scene_core.py`](lib/blender5/scene_core.py) | Blender 5.2/5.3 `BLENDER_EEVEE`/Cycles, AgX, bloom, haze, terminator rim, `build_gn_tree`, `audit_mesh_integrity` |
| [`lib/blender5/anim_curves.py`](lib/blender5/anim_curves.py) | Fritsch-Carlson `monotone_cubic` splines, damped springs, moving holds, Blender 5.x channelbag F-curve baking |
| [`references/style-recipes.md`](references/style-recipes.md) | Editorial 8-palette cookbook, 3 motion layers & anti-slop discipline |
| [`references/huggingface-models.md`](references/huggingface-models.md) | Open-weights HF local (`Kokoro-82M`, `Depth-Anything-V2`, `WhisperX`) vs cloud (`Wan2.2`, `TRELLIS.2`) tiers |
| [`references/camera-and-story.md`](references/camera-and-story.md) | 3-Clock pacing, 6-layer shot sheet, camera move disambiguation, Footage-as-Light, Workprint loop |
| [`references/motion-grammar.md`](references/motion-grammar.md) | Easing curves, 1/3 simultaneous motion rule, 7 Look presets, typography scaling, Frame-0 poster rules |
| [`references/engine-recipes.md`](references/engine-recipes.md) | Copy-pasteable recipes across Playwright, depthShot, DiagramKit, Manim, Procedural SFX & Blender 5.x |
| [`references/director-pattern.md`](references/director-pattern.md) | 4-rule directorial checklist for both 16:9 films and standalone 9:16 interactive HTML shorts |

---

## Automated Ecosystem Tracking

A weekly GitHub Action ([`.github/workflows/weekly-upstream-watch.yml`](.github/workflows/weekly-upstream-watch.yml)) monitors related open-source animation, visualization, and rendering tools listed in [`references/upstream_watchlist.json`](references/upstream_watchlist.json) and writes digest updates to [`UPSTREAM_WATCH_REPORT.md`](UPSTREAM_WATCH_REPORT.md):

```bash
python3 scripts/check_upstream_repos.py --write-state --md-report UPSTREAM_WATCH_REPORT.md
```

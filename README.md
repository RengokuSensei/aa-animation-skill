# AA Animation Skill (`aa-animation-skill` v6.3)

A local-first, interconnected, quality-gated, multi-engine **code-to-film studio skill** combining **Three.js** (`three_post.js` + `accum_post.js` linear-float Halton AA/DoF/shutter), **Blender 5.2/5.3** (`AgX` + `Khronos PBR Neutral` + `openik_rig.py`), **`cpp-3d-styles`** (630 pure-CPU C++ 3D recipes + `check_bones.cpp`), **`anatomy`** (isometric/WebGL cutaway sandwiches), **10 material-native code styles + 10-step procedural realism** (`krisuuu2`, MIT), **`CharAI`** / `p5.brush` 2D, `depthShot.js`, **YouTube retention playbook v2**, **5-min interactive review template**, **Kaggle 30h GPU / 20h TPU + Colab T4 cloud offload**, **Android/Termux lite mode**, local `Kokoro-82M` / `Piper` narration + `earshot` foley, and broadcast **`1920×1080` BT.709 H.264 MP4** delivery — engineered safely inside **`4 GB` laptop VRAM**.

---

## Showcase (`v5.8.1` · Normal Full-Color · Three.js + `OpenIK3D`)

[![Joseph von Fraunhofer 1814 Workshop — Three.js + human_actor_3d.js (v5.8.1)](assets/ep02_act01_threejs_preview.webp)](https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.8.1/EP02_ACT01_THREEJS_20S_PROTOTYPE_1080P.mp4)

- **Watch / Download `1080p30` Master (`20.0s`, `10.3 MiB`, `h264`, `yuv420p`, `bt709`, `aac 48 kHz`, `-13.8 LUFS`, `TP=-1.7 dBFS`):**  
  https://github.com/RengokuSensei/aa-animation-skill/releases/download/v5.8.1/EP02_ACT01_THREEJS_20S_PROTOTYPE_1080P.mp4
- **Active Engine Stack:** `lib/vendor/three.module.min.js` + `3d/three_post.js` (Circle-of-Confusion bokeh DoF, dual-pass bloom, ACES Filmic) + `lib/three_kits/human_actor_3d.js` driven by `lib/motion_engine/openik_3d.js` two-bone arm IK + procedural walnut/plaster/brass PBR textures + bundled offline OFL cinema fonts (`Space Grotesk`, `Cormorant Garamond`, `JetBrains Mono`). Renders at ~`14.6 fps` @ `1080p30` on a `4 GB` GTX 1650 Max-Q.

![EP02 Act 1 Fraunhofer 1814 Three.js Showcase — Decoded 1080p30 Contact Sheet](assets/ep02_act01_threejs_sheet.jpg)

| Gate | Result | Measured Details |
|---|---|---|
| **`probe_mp4.sh`** | **PASS** | `1920×1080` · `h264` · `yuv420p` · `bt709` (`tv`) · `30/1` · `0` black segments · **`I=-13.8 LUFS`** · **`TP=-1.7 dBFS`** |
| **`flash_check.py`** | **PASS** | `600` frames @ `30.00 fps` · `mean_luma=84.8` · `max_luma=166.1` · zero unwanted flashes |
| **`motion_audit.py`** | **PASS** | **`0.0%` still ratio** · **`0.00s` longest frozen stretch** · `median delta=3.89` · `max=115.24` |
| **Scene Cuts** | **CLEAN** | Motivated cuts detected at `4.83s`, `11.17s`, `15.00s` (wide → knob reach → spectrum wall → brass loupe) |

---

## Core Studio Laws (`v6.3`)

1. **Gate 1 — Ask Color Mode First (Zero Exceptions):** Before rendering **any** preview sheet, kit demo, trial image, or video, ask: **Normal Full-Color** OR **B&W Chiaroscuro Ink + 1 Accent Color** (`mono_crimson` / `mono_amber` / `mono_cyan`, `1–5%` chromatic pixels, zero sepia sky washes).
2. **Gate 2 — Show Preview Stills First:** Render keyframes of every major stage into a picker sheet via `scripts/style_gallery.py`.
3. **Gate 3 — Wait for Approval:** Only render full video after the user approves the stills.
4. **Process-Chain Law (No Skipped Physics):** Every formation/lifecycle film explicitly lists every intermediate stage and transitions with conserved geometry/particles — never fade out a cloud and pop in a marble ball.
5. **3-Layer World Depth & Library-First Floor:** Never render one lone sphere inside an empty void. Reuse `Three.js` + `three_post.js` + `StageCore` or `Blender 5.2/5.3` (`lib/blender5/`) with foreground bokeh cues, multi-part midground hero, and atmospheric background depth.
6. **Engine-Truth & AI-Diffusion Honesty Rule:** Continuous physical transforms use **Three.js / GLSL / Blender 3D** (not static AI slides). Conversely, painterly anime character sakuga requires **diffusion I2V video-gen models** (`16–24+ GB` cloud VRAM or external API) — never pretend pure Three.js replaces them.
7. **FreeLLMAPI Second-Opinion Rule:** Optionally consult `≤ 4` shortlisted specialist models via `scripts/consult_freellmapi.py` (`FREELLMAPI_API_KEY`). **Never take advice at face value** — verify every claim locally.
8. **Audio-Locked Beat Sync & Zero-Drift Law (`v5.6`):** Never use hand-guessed `w:` weights across a narration stem; anchor every named object/year/discovery inside `clauses.json` from exact silence/WhisperX timestamps (`±1.0s`).
9. **Character-Driven Story Staging Law (`v5.6` → `v5.8`):** Never hold bare bars/diagrams `> 12–15s` in a human story — stage **3D hero shots** with **`lib/three_kits/human_actor_3d.js`** + `openik_3d.js`, **2D hero side-view shots** with **`CharAI/dist/char.js`** (superseding boxy flat `CharRig` vests for flagship films), plus `Shutter 36` and `dynamic-article` callouts.
10. **Visual Comprehension & Mute-Test Law (`v5.7`):** Watch every preview **with audio OFF**. Show a meaningful causal change every `2–4s`, draw every noun promised in a fact badge, pass the `360px` phone-scale check, and use cross-engine OpenIK (`openik_3d.js` + `openik_rig.py`) for articulated 3D motion ([`references/visual-comprehension-and-sync.md`](references/visual-comprehension-and-sync.md)).
11. **Active Engine Wiring Law (`v5.8`):** Cloned repos count for **zero** unless actually imported. Before coding any flagship shot, write the 3-line **Active Engine Header** from [`references/active-engine-wiring.md`](references/active-engine-wiring.md) naming the real renderer (`Three.js` + `three_post.js` / `accum_post.js` / `Blender 5.2+` / `g++ cpp-3d-styles`), character engine (`human_actor_3d.js` / `CharAI`), and real media plates.
12. **5-Minute Interactive Chunk & Critique Law (`v6.0–v6.3`):** Build `≤ 300s` `timeline_5min.json` chunks reviewed inside [`templates/review_5min_template.html`](templates/review_5min_template.html), run `check_bones.cpp` + `ROUNDS.md` (3+ harsh rounds) + fast-motion burst sheet before final encode!
- **New `v6.1–v6.5` Guides:** [`anatomy-isometric-machines.md`](references/anatomy-isometric-machines.md) · [`cpp-3d-styles-playbook.md`](references/cpp-3d-styles-playbook.md) · [`material-styles-and-realism.md`](references/material-styles-and-realism.md) · [`low-vram-cycles-recipe.md`](references/low-vram-cycles-recipe.md) · [`android-termux-lite.md`](references/android-termux-lite.md) · [`storytelling-and-humanizer-rules.md`](references/storytelling-and-humanizer-rules.md) (v2) · external link-only companion [`codesiddhant/3d-animator-lite`](https://github.com/codesiddhant/3d-animator-lite) *(proprietary local-use only — zero code bundled)*.

---

## Features

- **Modular Three.js Cosmic Kit (`lib/three_kits/cosmic_lifecycle.js`)** — 12 conserved stages (*Molecular Cloud → Jeans Fragmentation → Accretion Disk → Bipolar Jets → T-Tauri Clearing → Main Sequence → Red Supergiant → Onion Shells → Iron Collapse → Shock Breakout → Supernova Ejecta → Event Horizon*), switchable across **`mono_cyan`**, **`mono_crimson`**, **`mono_amber`**, and **`full`** color modes with deterministic `window.seek(t)`.
- **Offline Cinema Postprocessing (`3d/three_post.js`)** — Zero-CDN physical Circle-of-Confusion bokeh DoF, luminance-threshold dual-pass bloom, ACES Filmic tone mapping, vignette, and color grade.
- **Offline OFL Variable Fonts (`lib/vendor/fonts/`)** — `Space Grotesk`, `Cormorant Garamond` (regular + italic), and `JetBrains Mono` bundled alongside `KaTeX` and `NotoSansDevanagari`.
- **Blender 5.2/5.3 Helpers (`lib/blender5/`)** — `AgX - Medium High Contrast`, EEVEE `16–24` samples, closed-form shader distance haze (replaces expensive volumetrics), `bpy_52_lint.py`, and declarative Geometry Nodes builder.
- **2D, Diagrams, 2.5D & WASM CAD (`0 GB` VRAM)** — `p5.brush v3.3.2` painterly watercolor/hatch, `DoodleRig` / `CartoonRig` (`12 fps` on-twos cel boil), `DiagramKit` (`2:1` exploded axonometric), `depthShot.js` 2.5D parallax, plus `Sculta` / `Hullyeah` / `BoneDry` CAD-repair-rigging bridge (`3d/cad_mesh_bridge.py`).
- **Audio & Procedural Foley** — `Kokoro-82M` exact-timing TTS (`audio/SKILL.md`), `scripts/extract_audio_slice.py --whisperx` alignment, `scripts/build_sfx.py` (`21` procedural `48 kHz` cues including `whoosh_sub`, `riser_stutter`, `impact_gated`, `pluck`), `audio/moment_finder.py`, and CC0/CC-BY media sourcing (`sourcing/openverse_fetch.py` with auto `CREDITS.md`).
- **Deterministic Rendering & 4-Gate QC** — `scripts/render_seek.py` (NVIDIA ANGLE EGL auto-offload, `--layout-check`, `readcheck`, `--stills`, `--workprint`, `--shutter-subframes`, `--crf`), `scripts/style_gallery.py`, `scripts/flash_check.py`, `scripts/motion_audit.py`, `scripts/slop_lint.py`, `scripts/probe_mp4.sh`, and full-span `scripts/contact_sheet.sh`.
- **Hardware & Consultation Guards** — `scripts/gpu_vram_guard.py` (tier routing for `4 GB` laptops vs. cloud) and `scripts/consult_freellmapi.py` (budgeted `≤ 4`-model second-opinion client).

---

## How to Use

### 1. Install Once

```bash
git clone https://github.com/RengokuSensei/aa-animation-skill.git .agents/skills/aa-animation-skill
```

**Requirements:**
- **Python `3.10+`** with `numpy`, `scipy`, `pillow`, `playwright` (`python3 -m playwright install chromium`)
- **`ffmpeg` & `ffprobe`** (`6.x` / `7.x` on `PATH`)
- **Optional:** Blender `5.2+` (Flatpak or native), `Kokoro-82M` ONNX (`kokoro-onnx` + `soundfile`), `faster-whisper`, Node.js (WASM CAD tools).

### 2. Run the Included Cosmic Lifecycle Example (All 4 Color Modes)

A ready-to-run harness lives in [`examples/cosmic_lifecycle/`](examples/cosmic_lifecycle/) (`index.html`, `cues.json`, `narration_script.json`):

```bash
# 1. Check layout, subtitle safe band, and reading-hold durations
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py \
  .agents/skills/aa-animation-skill/examples/cosmic_lifecycle/index.html --layout-check

# 2. Gate 2 — Render preview stills across all 12 stages & build picker sheet
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py \
  .agents/skills/aa-animation-skill/examples/cosmic_lifecycle/index.html \
  --stills 3,9,15,21,27,33,39,45.5,51.8,56.5,62.5,69 --out-dir out/stills

python3 .agents/skills/aa-animation-skill/scripts/style_gallery.py \
  --item "01 · Cloud" out/stills/still_00_t3.00s.png \
  --item "04 · Jets" out/stills/still_03_t21.00s.png \
  --item "08 · Shells" out/stills/still_07_t45.50s.png \
  --item "10 · Shock" out/stills/still_09_t56.50s.png \
  --item "12 · Horizon" out/stills/still_11_t69.00s.png \
  --out out/gate2_gallery.png

# 3. Synthesize the included 15-cue procedural SFX stem (48 kHz)
python3 .agents/skills/aa-animation-skill/scripts/build_sfx.py \
  --cues .agents/skills/aa-animation-skill/examples/cosmic_lifecycle/cues.json \
  --out out/sfx.wav

# 4. Fast rhythm workprint (640x360 @ 12fps — catches camera/clipping issues in ~21s!)
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py \
  .agents/skills/aa-animation-skill/examples/cosmic_lifecycle/index.html \
  --workprint --workers 3 --render out/workprint.mp4 --audio out/sfx.wav

# 5. Final 1080p24 BT.709 master (~2 min on GTX 1650 Max-Q)
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py \
  .agents/skills/aa-animation-skill/examples/cosmic_lifecycle/index.html \
  --shutter-subframes 2 --workers 3 --crf 22 \
  --render out/cosmic_lifecycle_1080p24.mp4 --audio out/sfx.wav
```

*(Pass `?mode=mono_cyan`, `?mode=mono_crimson`, `?mode=mono_amber`, or `?mode=full` when previewing in a browser; edit `const colorMode = params.get('mode') || 'mono_cyan';` in `examples/cosmic_lifecycle/index.html` to switch the rendered default.)*

### 3. Full Quality-Gated Workflow for Any New Film

```bash
# 0. Preflight GPU/RAM/disk budget (valid local engines: threejs, webgl2_depthshot, blender, canvas2d)
python3 .agents/skills/aa-animation-skill/scripts/gpu_vram_guard.py --engine threejs
python3 .agents/skills/aa-animation-skill/3d/cad_mesh_bridge.py --probe

# 1. Optional second-opinion review on your Process Chain (<= 4 shortlisted models)
export FREELLMAPI_API_KEY="freellmapi-..."
python3 .agents/skills/aa-animation-skill/scripts/consult_freellmapi.py --role director --prompt-file process_chain.md

# 2. Extract external VO timing & generate SFX (normalize mix: -14 LUFS, TP <= -1.0 dBFS)
python3 .agents/skills/aa-animation-skill/scripts/extract_audio_slice.py voice.mp3 --start 0 --end 72 --out audio/slice.wav --analyze --beats --json-out timing.json
ffmpeg -i mix_pre.wav -af "loudnorm=I=-14.2:TP=-1.6:LRA=11.0,aresample=192000,alimiter=limit=0.82:level=false:attack=3:release=50,aresample=48000" -c:a aac -b:a 192k -ar 48000 -ac 2 audio/mix.m4a

# 3. Mandatory 4-Gate Post-Render QC + full-span contact sheet
python3 .agents/skills/aa-animation-skill/scripts/flash_check.py out/final.mp4
python3 .agents/skills/aa-animation-skill/scripts/motion_audit.py out/final.mp4
python3 .agents/skills/aa-animation-skill/scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png
bash .agents/skills/aa-animation-skill/scripts/probe_mp4.sh out/final.mp4 1920x1080 24
bash .agents/skills/aa-animation-skill/scripts/contact_sheet.sh out/final.mp4 out/decoded_sheet.png 4x3
```

### 4. Copy-Paste Agent Prompt Template

```text
Using aa-animation-skill v5.4, build a 60-72s 1920x1080 animation on [TOPIC].
1. Preflight assets & run gpu_vram_guard.py (--engine threejs or blender).
2. Ask Color Mode FIRST (Gate 1): Normal Full-Color vs. B&W Chiaroscuro Ink + 1 Accent.
3. Write a Process-Chain table listing every intermediate physical stage (zero skipped steps).
4. Build with real installed libs (Three.js + three_post.js + StageCore + bundled OFL fonts, or Blender 5.2+ EEVEE AgX).
5. Show Gate-2 preview stills of every stage via style_gallery.py and WAIT for approval before rendering video.
6. Render --workprint first, check decoded transition frames, then render 1080p24 BT.709 master (-14 LUFS, TP <= -1.0 dBFS) and pass all 4 QC gates.
```

> **Pro tip (`4 GB` VRAM laptop hygiene):** Run **one heavy engine at a time**, cap `--workers 3`, keep textures `≤ 2048 px`, use `--crf 21–23` for compact masters, and use NVIDIA offload for headless Blender:  
> `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia flatpak run org.blender.Blender -b --factory-startup scene.blend -P render.py --python-exit-code 1`

---

## Repository Map (`v5.8`)

| Path | Purpose |
|---|---|
| [`SKILL.md`](SKILL.md) · [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) · [`TOOLING.md`](TOOLING.md) | Top-level router, 7-phase plan, 10 studio laws & laptop compute limits |
| [`lib/three_kits/cosmic_lifecycle.js`](lib/three_kits/cosmic_lifecycle.js) · [`human_actor_3d.js`](lib/three_kits/human_actor_3d.js) | 12-stage conserved Three.js cosmic kit + articulated 3D tailored human rig driven by `OpenIK3D` two-bone arm IK |
| [`examples/cosmic_lifecycle/`](examples/cosmic_lifecycle/) | Ready-to-render trailer harness (`index.html`, `cues.json`, `narration_script.json`) |
| [`lib/vendor/fonts/`](lib/vendor/fonts/) | Offline OFL fonts (`Space Grotesk`, `Cormorant Garamond`, `JetBrains Mono`) + KaTeX/Devanagari |
| [`lib/motion_engine/`](lib/motion_engine/) | `stage_core.js`, `depthshot.js`, `diagram_kit.js`, `cartoon_rig.js`, `doodle_rig.js`, **`openik_3d.js`** (MIT OpenIK port: TwoBone/FABRIK/CCD/Multi-FABRIK + Hinge/BallSocket limits), **`character/`** (modular 2-bone IK `CharRig`) |
| [`3d/three_post.js`](3d/three_post.js) · [`3d/cad_mesh_bridge.py`](3d/cad_mesh_bridge.py) | Physical CoC bokeh/bloom/ACES pipeline & WASM CAD/rigging bridge |
| [`lib/blender5/`](lib/blender5/) | Blender `5.2/5.3` `scene_core.py` (`AgX`, closed-form haze, GN builder), `anim_curves.py`, & **`openik_rig.py`** (OpenIK constraints + channelbag FABRIK baker) |
| [`story/`](story/SKILL.md) · [`2d/`](2d/SKILL.md) · [`3d/`](3d/SKILL.md) · [`audio/`](audio/SKILL.md) · [`qc/`](qc/SKILL.md) | Progressive domain playbooks (read only what the shot needs) |
| [`scripts/`](scripts/) | `render_seek.py`, `style_gallery.py`, `build_sfx.py`, `extract_audio_slice.py`, `gpu_vram_guard.py`, `consult_freellmapi.py`, `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh`, `contact_sheet.sh` |
| [`references/active-engine-wiring.md`](references/active-engine-wiring.md) | `v5.8` Tier A/B/C honest tool-usage matrix & mandatory 3-line Active Engine Header |
| [`references/visual-comprehension-and-sync.md`](references/visual-comprehension-and-sync.md) | EP02 Act 1 post-mortem, `clauses.json` schema, 6 Mute-Test rules & dual IK routing |
| [`references/repo-capability-atlas.md`](references/repo-capability-atlas.md) · [`references/curated-sites-and-resources.md`](references/curated-sites-and-resources.md) | Verified `64+`-clone capability atlas (incl. `CharAI`, `animation-styles`, `stick-figure-shorts`, `drawn-by-code`, `VibeFilming`) + live interactive demo sites & labs |
| [`references/lessons-learned-v54.md`](references/lessons-learned-v54.md) | Post-mortem engineering notes from building & debugging the `v5.4` master |
| [`references/freellmapi-consultation.md`](references/freellmapi-consultation.md) | Budgeted `≤ 4`-model second-opinion protocol & specialist shortlist |
| [`references/huggingface-models.md`](references/huggingface-models.md) | Local `4 GB` vs. cloud `6–24+ GB` open-weights model matrix |
| [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | CC0/PDM/CC-BY media search & downloader with auto `CREDITS.md` |

---

## Automated Ecosystem Tracking

A weekly GitHub Action ([`.github/workflows/weekly-upstream-watch.yml`](.github/workflows/weekly-upstream-watch.yml)) monitors upstream open-source animation repos in [`references/upstream_watchlist.json`](references/upstream_watchlist.json) and updates [`UPSTREAM_WATCH_REPORT.md`](UPSTREAM_WATCH_REPORT.md):

```bash
python3 scripts/check_upstream_repos.py --write-state --md-report UPSTREAM_WATCH_REPORT.md
```

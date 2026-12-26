---
name: aa-animation-skill
description: >-
  AA Animation Skill v6.3 — Interconnected quality-gated multi-engine
  code-to-film studio organized cleanly into WORKFLOW_PLAN.md, story/, 2d/,
  3d/, audio/, qc/, and sourcing/. Combines Three.js (`three_post.js` +
  `accum_post.js` linear-float Halton AA/DoF/shutter), `human_actor_3d.js` +
  `openik_3d.js`, Blender 5.2/5.3 (`openik_rig.py` + Cycles presets/traps),
  `cpp-3d-styles` (630 pure-CPU C++ 3D recipes + `check_bones.cpp`), `anatomy`
  (isometric/WebGL cutaway sandwiches), 10 material-native code styles +
  10-step procedural realism (`krisuuu2`), `CharAI`, YouTube retention playbook
  v2, 5-min interactive chunk review, Kaggle 30h GPU / 20h TPU + Colab T4
  cloud offload, Android/Termux lite mode, and `freellmapi.service` review.
---

# AA Animation Skill v6.3

**A script that exits `0` is NOT a finished film. The decoded frames, unbroken physical causality, layered 3D world depth, readable hold times, transition seams, and mixed audio are the product.**

> **PERMANENT STUDIO LAWS (`v5.7`):**
> 1. **Gate 1 — Ask Color Mode First (ZERO EXCEPTIONS):** Before rendering **any** preview sheet, kit demo, smoke-test gallery, trial image, or video, ask: **Normal Full-Color** OR **B&W Chiaroscuro Ink + 1 Accent Color** (`mono_crimson` / `mono_amber` / `mono_cyan`, matching `/mnt/adi/send.recive/ai img style/`: pure ink-black `#050506` + bone parchment `#EFEAE0` + engraving cross-hatching + **only `1–5%` spot-accent pixels**, zero sepia sky washes)? If B&W, confirm which single accent hue (`crimson` default, `amber`, or `cyan`).
> 2. **Gate 2 — Show Preview Images First:** Render preview stills of every major beat / live stage (`scripts/style_gallery.py`).
> 3. **Gate 3 — Wait for Approval:** Only render video after the user approves the stills.
> 4. **Engine-Truth & AI-Diffusion Honesty Rule:** Never fake a continuous physical transformation with static AI plates + parallax cuts (`Option C · Mix`). Conversely, **never promise pure Three.js/GLSL code will match AI video-diffusion character sakuga** (`Seedance`/`Kling`/`Wan`/`Veo` painterly anime fights) — name the real tool class honestly up front.
> 5. **Process-Chain Law (No Skipped Steps):** Every formation/lifecycle film MUST list every intermediate physical state (*e.g., cloud → fragmentation → rotating flattened accretion disk → bipolar jets → T-Tauri clearing → main sequence → core exhaustion/giant → concentric shells → iron photodisintegration → shock stall → supernova fingers → collapse past TOV → event horizon*) and **visibly transition through them with conserved geometry/particles** — never fade out a cloud and pop in a ball.
> 6. **3-Layer World Depth & Library-First Floor:** Never render one lone sphere inside an empty void. Use the repo's **actual 3D engines** (`lib/vendor/three.module.min.js` + `3d/three_post.js` `InstancedMesh` particles/debris/bloom, or `Blender 5.2+` `lib/blender5/`) instead of hand-typing bare monolithic fragment shaders, with foreground scale cues, multi-part midground hero, and atmospheric background parallax.
> 7. **FreeLLMAPI Second-Opinion Rule (`references/freellmapi-consultation.md`):** Consult **at most 2–4 shortlisted specialist models** at `http://127.0.0.1:3001/v1` via `scripts/consult_freellmapi.py` (`FREELLMAPI_API_KEY`). **NEVER take their advice at face value** — verify every claim against live code, physics constants, and decoded frames.
> 8. **Audio-Locked Beat Sync & Zero-Drift Law (`v5.6` — EP02 Act 1 Lesson):** **NEVER** time shots across a narration stem using rough hand-guessed relative weights (`w: 22, w: 24`). Always anchor every major named beat (e.g., *Vega 1872*, *88 constellations*, *Guntur 1868*, *Saha 1920*) directly to **exact audio silence troughs / WhisperX word timestamps** inside a **`clauses.json`** matrix (`±1.0s` accuracy; payoff lands in the pause right before the spoken word!).
> 9. **Character-Driven Story Staging Law (`v5.6`):** Never hold a bare diagram or spectrum bar for `> 12–15s` during a human historical story. Act out every discovery using the modular **2-bone IK body-part rig** (`lib/motion_engine/character/{ik,parts,presets,motions,index}.js` — with OpenIK `softenReach`, `onTwos` 12 fps cel boil, lip-sync & blinks) paired with `Shutter 36` transitions and `dynamic-article` step-linked paper/diagram callouts.
> 10. **Visual Comprehension & Mute-Test Law (`v5.7` — [`references/visual-comprehension-and-sync.md`](references/visual-comprehension-and-sync.md)):** Watch every preview contact sheet / workprint **with audio OFF**. If a viewer cannot tell *what is happening, what changed, and WHY* from the pictures, causal arrows, and `Before → After` comparisons alone, **stop and rebuild the visual metaphor** — never hide a generic looping diagram behind a subtitle badge. Show a meaningful causal change every **`2–4s`**, draw every noun promised in a fact badge, and check a `360px`-wide phone-scale sheet before rendering final `1080p`.
> 11. **5-Minute Chunk & Interactive Template Law (`v6.0` — [`references/five-min-template-and-v6-fusion.md`](references/five-min-template-and-v6-fusion.md)):** **NEVER render a whole 8–48 minute video in one go.** Always build **`≤ 300s` (`5 min`)** chunks with a two-level `timeline_5min.json` (`macro_world` `15–35s` + `micro_beat` `2–5s` anchored to `trigger_word` + `lead_ms: 200`), zero bare `#06070a` voids on terrestrial historical scenes, real CC0 SFX (`~/.gemini/config/skills/sound-effects/sfx/`), and present the live chunk inside [`templates/review_5min_template.html`](templates/review_5min_template.html) (**Mute Test**, audio scrub, per-beat Approve/Fix JSON export) **before** rendering any MP4.

## 0. Mandatory First Steps (Never Skip)

Read [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) before starting any video:
1. **Preflight Assets & Hardware First:** Scan `02_assets/`, `03_blender_scenes/`, `05_renders/`, run `scripts/gpu_vram_guard.py` and `3d/cad_mesh_bridge.py --probe`.
2. **Fact-Check, "Aha Moment" & Anti-Algorithm:** Draft script/beats using [`story/SKILL.md`](story/SKILL.md); reject cliché first picks (`antialgorithm`).
3. **3-Way Visual Bake-Off & Image-Approval Law (Before Any Video Render):** Show candidate stills across **(A) Pure Code GLSL/Canvas**, **(B) Hybrid Nano Banana + `depthShot.js` 2.5D**, and/or **(C) Mix (Nano Banana art plates + crisp code scientific diagrams/labels — zero AI garbled text!)** tiled via [`scripts/style_gallery.py`](scripts/style_gallery.py). Default house look: **B&W chiaroscuro ink + 1 single accent hue** (`1–5%` chromatic pixel share via `StageCore.LOOKS.mono_crimson / mono_amber / mono_cyan`). **Wait for user approval before rendering video.**

## 1. Progressive Domain Routing (Read Only What the Shot Needs)

| Need | Domain Module | Primary Tools & Patterns |
|---|---|---|
| **End-to-End Plan & Laptop-Safe Compute Budget** | [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) | 7-phase plan, Diagram-vs-Animation decision matrix, `GTX 1650 4 GB` + cloud offload guardrails |
| **Story, Fact-Check, Director, Vox/Shorts/Anime** | [`story/SKILL.md`](story/SKILL.md) | `toon-story`, `vox-director` (A/B/C-roll + bake-off), `manim-composer`, `antialgorithm`, `bang-motion` Anti-PPT, `claude-shorts` |
| **2D Paint, Characters, Chalk, Diagrams, Math, Reels** | [`2d/SKILL.md`](2d/SKILL.md) | `p5.brush v3.3.2`, `CharRig` (`character/` + OpenIK `softenReach`), `DoodleRig`, `CartoonRig`, `DiagramKit`, `Shutter 36`, `dynamic-article`, **`anatomy` (`kit/{lathe,tube,audit}.mjs`)**, `Manim` |
| **Isometric Machines & Sandwiched WebGL Cutaways** | [`references/anatomy-isometric-machines.md`](references/anatomy-isometric-machines.md) | `wheresryan22/anatomy` (`★33.1k`, MIT, local!): `interactive`/`WebGL`/`3D` modifiers, 5 themes, `line ends: 0`, `raptor-engine` shader sandwich! |
| **Pure-CPU C++ 3D Styles & Rig/Directing Audit (`v6.2`)** | [`references/cpp-3d-styles-playbook.md`](references/cpp-3d-styles-playbook.md) | `petergpt/cpp-3d-styles` (MIT, local `141 MB`): **630 searchable C++ 3D recipes** (`styles.py`), 16 films, `check_bones.cpp` drift test, 8 directing/motion/optics laws! |
| **Material-Native Styles, 10-Step Realism & `accum_post.js` (`v6.3`)** | [`references/material-styles-and-realism.md`](references/material-styles-and-realism.md) | `krisuuu2` (`MIT`, `3.2 MB`): 10-step zero-asset Three.js world checklist, 10 material styles (`Living Woodblock`, `Light Painting`, `Blown Glass`...), Blender 5.2 Cycles presets + 7 traps, **`lib/three_kits/accum_post.js`**! |
| **Low-VRAM Cycles Hero Recipe (`v6.4` — `3–4 GB` vs. `T4 15 GB`)** | [`references/low-vram-cycles-recipe.md`](references/low-vram-cycles-recipe.md) | Real measured benchmark: **`610.7 MB`** peak VRAM at `1080p`, **opposite OIDN rule** (Colab T4 `OPTIX + GPU OIDN` `10×` faster vs. GTX 1650 `CUDA + CPU OIDN` `23%` faster), `persistent_data=True`, Blender `5.3.0` `Scene.node_tree` break! |
| **5-Minute Chunking & Interactive Review Template** | [`references/five-min-template-and-v6-fusion.md`](references/five-min-template-and-v6-fusion.md) | `≤ 300s` `timeline_5min.json` chunks (`trigger_word` + `lead_ms: 200`), real CC0 SFX, [`templates/review_5min_template.html`](templates/review_5min_template.html) Mute-Test reviewer! |
| **Storytelling, Retention Playbook v2 & Dual-Script Lint** | [`references/storytelling-and-humanizer-rules.md`](references/storytelling-and-humanizer-rules.md) | *But/Therefore*, 5 verbatim YouTube retention mechanics (`Because Science`, `GetsetflySCIENCE`, `Nitish Rajput`), `humanizer` v5.0.2, automated lint regex! |
| **Active Engine Wiring & Anti-Shelfware Matrix** | [`references/active-engine-wiring.md`](references/active-engine-wiring.md) | Tier A/B/C honest audit: which repos are *actually executed* vs reference-only + mandatory 3-line Active Engine Header! |
| **3D Scenes, PBR Craft, Human Actor IK, DoF Post** | [`3d/SKILL.md`](3d/SKILL.md) | `Three.js` + `three_post.js` + **`human_actor_3d.js`** + `openik_3d.js`, `Blender 5.2+` (`openik_rig.py`), procedural PBR wood/brass/plaster (`threeJS.mp4` bar), `Sculta`/`Hullyeah`/`BoneDry` |
| **Narration, Voice, Foley Physics, Score & Sync** | [`audio/SKILL.md`](audio/SKILL.md) | `Kokoro` ONNX exact duration TTS, `VoiceStudio`, `WhisperX`, `clauses.json` voice-clock, `build_sfx.py`, `moment_finder.py --fine` |
| **Visual/Temporal QC, Mute-Test, Readcheck & MP4 Gates** | [`qc/SKILL.md`](qc/SKILL.md) | `render_seek.py` (`--layout-check` + `readcheck`), **Mute Test** + `360px` phone check, `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh` |
| **Visual Comprehension & Clause-Sync Contract** | [`references/visual-comprehension-and-sync.md`](references/visual-comprehension-and-sync.md) | EP02 Act 1 post-mortem, `clauses.json` schema, 6 Mute-Test rules, dual IK routing |
| **Open-Weights Local/Cloud Models & CC Sourcing** | [`references/huggingface-models.md`](references/huggingface-models.md), [`references/freefield-and-ai-video-routing.md`](references/freefield-and-ai-video-routing.md) & [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | Local `4 GB` vs Cloud `15–24+ GB` (`freefield`, `TRELLIS`, `Hunyuan3D-2`, `UniRig`, `Kimodo`/`ProtoMotions`/`Audio2Face`), Openverse CC |
| **Complete 64+ Repo Capability Atlas & Live Sites** | [`references/repo-capability-atlas.md`](references/repo-capability-atlas.md) & [`references/curated-sites-and-resources.md`](references/curated-sites-and-resources.md) | Verified audit of all local clones (incl. **`CharAI`**, **`animation-styles`**, **`stick-figure-shorts`**, `drawn-by-code` sparse, `VibeFilming`, `openik-unity`, `animate`, `ai-3d-animator-skill`) + live sites |
| **Dual Scroll-Film Web Companion** | [`../aa-web-skill/references/scrolltide-motion.md`](../aa-web-skill/references/scrolltide-motion.md) | `scrolltide/ai-studio-skill` pinned scroll films & interactive web lessons |
| **Android / Termux Lite Mode** | [`references/android-termux-lite.md`](references/android-termux-lite.md) | `5.4 MB` core audit, ARM64 `Piper` ONNX (`~60 MB`) mobile-ready workflow |

## 1.5 Interconnected Studio Pipeline (End-to-End Handoffs)

```mermaid
flowchart LR
  S["story/SKILL.md + Retention v2 + Lint"] --> A["audio/SKILL.md + clauses.json + Flow/CC0 SFX"]
  A --> G1["Gate 1: Color Mode + Style Bake-Off (style_gallery.py)"]
  G1 --> E2["2d/SKILL.md (CharAI, p5.brush, anatomy)"]
  G1 --> E3["3d/SKILL.md (Three.js, accum_post, Blender 5.2, cpp-3d-styles)"]
  E2 --> G2["Gate 2: review_5min_template.html + Mute Test + check_bones.cpp"]
  E3 --> G2
  G2 --> G3["Gate 3: Approved MP4 Render (render_seek.py / Blender / g++)"]
  G3 --> Q["qc/SKILL.md (ROUNDS.md, Motion Burst, flash/motion/slop/probe)"]
```

- **Upgrades stack together — never siloed:** Design a planetary cutaway in **`anatomy`** → light its atmosphere with **`realistic-3d-prompt` 10-step realism** → drive magnetic-field strands with **`Light Painting`** (`code-animation-skill`) or **`cpp-3d-styles` `#25`** → render hero stills via **`accum_post.js`** (`N=16..32` float passes) and fast 5-min chunks via **`three_post.js`** → verify bones with **`check_bones.cpp`** → lock cues inside **`clauses.json` + `timeline_5min.json`** → review in **`review_5min_template.html`** → clear **`ROUNDS.md` + motion-burst + `qc/SKILL.md`**!
- **Hardware & Cloud Tier Router:** Local `GTX 1650 4 GB` (`three_post.js` / EEVEE `16–32` smp) · **Pure-CPU / Android Termux** (`references/android-termux-lite.md`: `Piper` ONNX + Canvas 2D + `cpp-3d-styles` `g++ -O2`) · **Cloud GPUs** (`Kaggle 30h/wk GPU, 20h/wk TPU` + `Colab T4` for `Hunyuan3D-2`/`TRELLIS`/`UniRig`/TTS fine-tuning; see `references/huggingface-models.md` & `references/freefield-and-ai-video-routing.md`).

## 2. Six Non-Negotiable Craft Floors

1. **Image Approval Law (Never Skip):** Always show still preview images of every major beat before rendering any full video.
2. **Frame 0 Is the Poster:** Never fade up from black (`YAVG > 6.0`). One focal hero filling `60–80%` of usable frame height in a single closed `StageCore.LOOKS` palette (`mono_crimson` / `mono_amber` / `mono_cyan` default `1–5%` accent).
3. **Animate What Belongs (`make-the-film` + `bang-motion` + `html-anime`):** Show causal change, **never** `>= 3` faded slide `<section>`s or `> 2` text levels per beat. Hard-edged chiaroscuro cels, `24 fps` cel timing on twos (sparks/speedlines on ones), and **one expensive sakuga shot** per sequence. Keep living motion active (`<= 3.0s` freeze limit).
4. **Readable Typography & `readcheck`:** Titles `>= 56px`, labels `>= 32px`, subtitle clear band (`y = 930..1045`). Register readable strings via `StageCore.claimText()` or `window.TEXTS(t)` (`hold >= max(1.5s, cjk/4.5 + latin/15 + 1.5s)`). Never let AI image models bake scientific text — overlay crisp code vectors & equations instead (`Option C · Mix`).
5. **Vector Law & Log-Space Zooms:** Interpolate zooms via `StageCore.logZoom()`, match axis/sign/velocity across continuous transitions (`cutTheCurveExit/Entry`, `zoomThroughExit/Entry`), and shift musical mode with lighting temperature (`keep-warm`).
6. **Proof Before Scaling:** Preflight -> Image-Approval Bake-Off (`A`/`B`/`C`) -> **User Approves Images** -> `--layout-check` -> Workprint (`--workprint`) -> *Look-Name-Change* fixes -> SFX (`-14 LUFS`, `+12 dB` VO margin, TP `<= -1.0 dBFS`) -> `1080p` BT.709 Master -> QC + `read_file` frame inspection.

## 3. Core CLI Loop

```bash
python3 .agents/skills/aa-animation-skill/scripts/gpu_vram_guard.py --engine threejs
python3 .agents/skills/aa-animation-skill/scripts/style_gallery.py --item "A · Ink" a.png --item "B · 3D" b.png --out out/style_options.png
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --layout-check
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --workprint --render out/workprint.mp4 --audio slice.wav
python3 .agents/skills/aa-animation-skill/scripts/build_sfx.py --cues cues.json --out audio/sfx.wav
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --shutter-subframes 4 --render out/final.mp4 --audio mix.m4a
python3 .agents/skills/aa-animation-skill/scripts/flash_check.py out/final.mp4 && \
  python3 .agents/skills/aa-animation-skill/scripts/motion_audit.py out/final.mp4 && \
  python3 .agents/skills/aa-animation-skill/scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png && \
  bash .agents/skills/aa-animation-skill/scripts/probe_mp4.sh out/final.mp4 1920x1080 30
```

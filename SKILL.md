---
name: aa-animation-skill
description: >-
  AA Animation Skill v5.5 — Quality-gated multi-engine code-to-film studio
  organized cleanly into WORKFLOW_PLAN.md, story/, 2d/, 3d/, audio/, qc/, and
  sourcing/. Always checks assets/hardware first, enforces the 3-Gate Law,
  Engine-Truth Rule, Process-Chain Law (no skipped intermediate physics),
  3-Layer World Depth Floor (no lone sphere in void), real Three.js/Blender
  library utilization, verified 52-repo Capability Atlas + Freefield cloud-GPU
  & Ingredients-mode sakuga routing, and critical-review consultation via
  freellmapi.service.
---

# AA Animation Skill v5.5

**A script that exits `0` is NOT a finished film. The decoded frames, unbroken physical causality, layered 3D world depth, readable hold times, transition seams, and mixed audio are the product.**

> **PERMANENT STUDIO LAWS (`v5.3`):**
> 1. **Gate 1 — Ask Color Mode First (ZERO EXCEPTIONS):** Before rendering **any** preview sheet, kit demo, smoke-test gallery, trial image, or video, ask: **Normal Full-Color** OR **B&W Chiaroscuro Ink + 1 Accent Color** (`mono_crimson` / `mono_amber` / `mono_cyan`, matching `/mnt/adi/send.recive/ai img style/`: pure ink-black `#050506` + bone parchment `#EFEAE0` + engraving cross-hatching + **only `1–5%` spot-accent pixels**, zero sepia sky washes)? If B&W, confirm which single accent hue (`crimson` default, `amber`, or `cyan`).
> 2. **Gate 2 — Show Preview Images First:** Render preview stills of every major beat / live stage (`scripts/style_gallery.py`).
> 3. **Gate 3 — Wait for Approval:** Only render video after the user approves the stills.
> 4. **Engine-Truth & AI-Diffusion Honesty Rule:** Never fake a continuous physical transformation with static AI plates + parallax cuts (`Option C · Mix`). Conversely, **never promise pure Three.js/GLSL code will match AI video-diffusion character sakuga** (`Seedance`/`Kling`/`Wan`/`Veo` painterly anime fights) — name the real tool class honestly up front.
> 5. **Process-Chain Law (No Skipped Steps):** Every formation/lifecycle film MUST list every intermediate physical state (*e.g., cloud → fragmentation → rotating flattened accretion disk → bipolar jets → T-Tauri clearing → main sequence → core exhaustion/giant → concentric shells → iron photodisintegration → shock stall → supernova fingers → collapse past TOV → event horizon*) and **visibly transition through them with conserved geometry/particles** — never fade out a cloud and pop in a ball.
> 6. **3-Layer World Depth & Library-First Floor:** Never render one lone sphere inside an empty void. Use the repo's **actual 3D engines** (`lib/vendor/three.module.min.js` + `3d/three_post.js` `InstancedMesh` particles/debris/bloom, or `Blender 5.2+` `lib/blender5/`) instead of hand-typing bare monolithic fragment shaders, with foreground scale cues, multi-part midground hero, and atmospheric background parallax.
> 7. **FreeLLMAPI Second-Opinion Rule (`references/freellmapi-consultation.md`):** Consult **at most 2–4 shortlisted specialist models** at `http://127.0.0.1:3001/v1` via `scripts/consult_freellmapi.py` (`FREELLMAPI_API_KEY`). **NEVER take their advice at face value** — verify every claim against live code, physics constants, and decoded frames.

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
| **2D Paint, Characters, Chalk, Diagrams, Math, Reels** | [`2d/SKILL.md`](2d/SKILL.md) | `p5.brush v3.3.2`, `DoodleRig` (on-twos), `CartoonRig`, `DiagramKit`, Exploded SVG, `Visualize`, `Manim`, `video-system/toon`, `Remotion` |
| **3D Scenes, CAD, Rigging, DoF Post, 2D-in-3D, 2.5D** | [`3d/SKILL.md`](3d/SKILL.md) | `Blender 5.2+` (`keep-warm` shader haze & audit), `Three.js` + `three_post.js`, `claude-animated-shorts`, `depthShot`, `Sculta`/`Hullyeah`/`BoneDry` |
| **Narration, Voice, Foley Physics, Score & Sync** | [`audio/SKILL.md`](audio/SKILL.md) | `Kokoro` ONNX exact duration TTS, `VoiceStudio`, `WhisperX`, `build_sfx.py` (`21` cues + `pluck`), `moment_finder.py --fine`, `keep-warm` key-shift |
| **Visual/Temporal QC, Anti-PPT, Readcheck & MP4 Gates** | [`qc/SKILL.md`](qc/SKILL.md) | `render_seek.py` (`--layout-check` + `readcheck`), `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh`, *Look-Name-Change* |
| **Open-Weights Local/Cloud Models & CC Sourcing** | [`references/huggingface-models.md`](references/huggingface-models.md), [`references/freefield-and-ai-video-routing.md`](references/freefield-and-ai-video-routing.md) & [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | Local `4 GB` vs Cloud `15–24+ GB` (`freefield` `genjutsu`/`mixed-media`/`camera-moves`, `TRELLIS`, `Hunyuan3D-2`, `UniRig`, `HY-Motion`), unpinned `Ingredients`-mode sakuga rules, Openverse CC |
| **Complete 52-Repo Capability Atlas** | [`references/repo-capability-atlas.md`](references/repo-capability-atlas.md) | Verified audit of every local clone (`three-quarks`, `react-three-rapier`, `effectcraft`, `OpenMontage`, `Orkas-VideoStudio`, `lemo-opuscar` 99 styles, `anidoodle` 32 styles, `Clipwing-skills`, `remotion-skills`, `factory-skill`) |
| **Dual Scroll-Film Web Companion** | [`../aa-web-skill/references/scrolltide-motion.md`](../aa-web-skill/references/scrolltide-motion.md) | `scrolltide/ai-studio-skill` pinned scroll films & interactive web lessons |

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

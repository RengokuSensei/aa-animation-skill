---
name: aa-animation-skill
description: >-
  AA Animation Skill v5.0 — Quality-gated multi-engine code-to-film studio
  organized cleanly into WORKFLOW_PLAN.md, story/, 2d/, 3d/, audio/, qc/, and
  sourcing/. Always checks assets/hardware first, runs a visual Style Bake-Off
  gallery (code or Gemini/Nano Banana frames) before building, routes every shot
  across diagrams vs. Manim vs. p5.brush vs. toon/Vox vs. 2D-in-3D vs. Sculta
  WASM CAD vs. Blender 5.2+ safely within 4 GB VRAM, and enforces readcheck,
  Anti-PPT, flash, motion, slop, and broadcast BT.709 MP4 QC.
---

# AA Animation Skill v5.0

**A script that exits `0` is NOT a finished film. The decoded frames, readable hold times, transition seams, and mixed audio are the product.**

## 0. Mandatory First Steps (Never Skip)

Read [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) before starting any video:
1. **Preflight Assets & Hardware First:** Scan `02_assets/`, `03_blender_scenes/`, `05_renders/`, run `scripts/gpu_vram_guard.py` and `3d/cad_mesh_bridge.py --probe`.
2. **Fact-Check, "Aha Moment" & Anti-Algorithm:** Draft script/beats using [`story/SKILL.md`](story/SKILL.md); reject cliché first picks (`antialgorithm`).
3. **Visual Style Bake-Off Before Coding:** Generate 3–4 candidate screenshots (local code engines or Gemini / Nano Banana `image-generator`), pack into one sheet via [`scripts/style_gallery.py`](scripts/style_gallery.py), and **let the user pick by eye**.

## 1. Progressive Domain Routing (Read Only What the Shot Needs)

| Need | Domain Module | Primary Tools & Patterns |
|---|---|---|
| **End-to-End Plan & Laptop-Safe Compute Budget** | [`WORKFLOW_PLAN.md`](WORKFLOW_PLAN.md) | 7-phase plan, Diagram-vs-Animation decision matrix, `GTX 1650 4 GB` + cloud offload guardrails |
| **Story, Fact-Check, Director, Vox/Shorts/Anime** | [`story/SKILL.md`](story/SKILL.md) | `toon-story`, `vox-director` (A/B/C-roll + bake-off), `manim-composer`, `antialgorithm`, `bang-motion` Anti-PPT, `claude-shorts` |
| **2D Paint, Characters, Chalk, Diagrams, Math, Reels** | [`2d/SKILL.md`](2d/SKILL.md) | `p5.brush v3.3.2`, `DoodleRig` (on-twos), `CartoonRig`, `DiagramKit`, Exploded SVG, `Visualize`, `Manim`, `video-system/toon`, `Remotion` |
| **3D Scenes, CAD, Rigging, DoF Post, 2D-in-3D, 2.5D** | [`3d/SKILL.md`](3d/SKILL.md) | `Blender 5.2+` (`keep-warm` shader haze & audit), `Three.js` + `three_post.js`, `claude-animated-shorts`, `depthShot`, `Sculta`/`Hullyeah`/`BoneDry` |
| **Narration, Voice, Foley Physics, Score & Sync** | [`audio/SKILL.md`](audio/SKILL.md) | `Kokoro` ONNX exact duration TTS, `VoiceStudio`, `WhisperX`, `build_sfx.py` (`21` cues + `pluck`), `moment_finder.py --fine`, `keep-warm` key-shift |
| **Visual/Temporal QC, Anti-PPT, Readcheck & MP4 Gates** | [`qc/SKILL.md`](qc/SKILL.md) | `render_seek.py` (`--layout-check` + `readcheck`), `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh`, *Look-Name-Change* |
| **Open-Weights Local/Cloud Models & CC Sourcing** | [`references/huggingface-models.md`](references/huggingface-models.md) & [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | Local `4 GB` vs Cloud `6–24+ GB` (`TRELLIS`, `Hunyuan3D-2`, `UniRig`, `HY-Motion`, `PartPacker`), Openverse CC + `CREDITS.md` |
| **Dual Scroll-Film Web Companion** | [`../aa-web-skill/references/scrolltide-motion.md`](../aa-web-skill/references/scrolltide-motion.md) | `scrolltide/ai-studio-skill` pinned scroll films & interactive web lessons |

## 2. Five Non-Negotiable Craft Floors

1. **Frame 0 Is the Poster:** Never fade up from black (`YAVG > 6.0`). One focal hero filling `60–80%` of usable frame height in a single cohesive `StageCore.LOOKS` palette.
2. **Animate What Belongs (`make-the-film` + `bang-motion`):** Show causal change, **never** `>= 3` faded slide `<section>`s or `> 2` text levels per beat. Keep living motion active (`<= 3.0s` freeze limit) or intentional `on-twos` cel boil under smooth `30 fps` cameras.
3. **Readable Typography & `readcheck`:** Titles `>= 56px`, labels `>= 32px`, subtitle clear band (`y = 930..1045`). Register readable strings via `StageCore.claimText()` or `window.TEXTS(t)` (`hold >= max(1.5s, cjk/4.5 + latin/15 + 1.5s)`).
4. **Vector Law & Log-Space Zooms:** Interpolate zooms via `StageCore.logZoom()`, match axis/sign/velocity across continuous transitions (`cutTheCurveExit/Entry`, `zoomThroughExit/Entry`), and shift musical mode with lighting temperature (`keep-warm`).
5. **Proof Before Scaling:** Preflight -> Style Bake-Off -> Stills & `--layout-check` -> Workprint (`--workprint`) -> *Look-Name-Change* fixes -> SFX (`-14 LUFS`, `+12 dB` VO margin, TP `<= -1.0 dBFS`) -> `1080p30` BT.709 Master -> QC + `read_file` frame inspection.

## 3. Core CLI Loop

```bash
python3 .agents/skills/aa-animation-skill/scripts/gpu_vram_guard.py --engine playwright_webgl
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

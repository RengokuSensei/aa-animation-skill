---
name: aa-animation-skill
description: >-
  AA Animation Skill v4.0 — Organized, quality-gated multi-engine code-to-film
  studio organized cleanly into 2d/, 3d/, audio/, qc/, and sourcing/ modules.
  Use when scripting, storyboarding, modeling, painting (p5.brush v3.3.2),
  animating (CartoonRig, DoodleRig, DiagramKit, Three.js CoC DoF, Blender 5.2+,
  Sculta/Forma, Hullyeah, BoneDry, Jolteon), sound-designing (earshot physics,
  Karplus-Strong pluck, Clipwing chroma moment sync), sourcing CC media
  (Openverse), or auditing any code-driven film for 1080p BT.709 MP4 delivery.
---

# AA Animation Skill v4.0

**A script that exits `0` is NOT a finished film. The decoded frames, readable hold times, transition seams, and mixed audio are the product.**

## 1. Progressive Domain Routing (Read Only What the Shot Needs)

| Need | Domain Module | Primary Tools & Engines |
|---|---|---|
| **2D Paint, Characters, Chalk, Isometric/SVG Diagrams, Math** | [`2d/SKILL.md`](2d/SKILL.md) | `p5.brush` (`v3.3.2`), `DoodleRig` (on-twos), `CartoonRig`, `DiagramKit`, Exploded SVG, `Manim`, [`video-system/toon`](2d/toon_reel_bridge.md) (`1080x1920` code-drawn reels) |
| **3D Scenes, CAD, Conditioning, Rigging, DoF Post, 2.5D** | [`3d/SKILL.md`](3d/SKILL.md) | `Blender 5.2+`, `Three.js` + `three_post.js` (CoC DoF + Bloom), `depthShot`, `Sculta`/`Forma`, `Hullyeah`, `BoneDry`, `Jolteon` |
| **Sound Design, Foley Physics, Plucked Stings & Kokoro TTS** | [`audio/SKILL.md`](audio/SKILL.md) | `build_sfx.py` (`21` cues incl. `whoosh_sub`, `riser_stutter`, `impact_gated`, `pluck`), `moment_finder.py --fine`, Kokoro neural ONNX timed TTS (`narrate.py`), `extract_audio_slice.py` |
| **Visual/Temporal QC, Readcheck, Anti-Slop & MP4 Gates** | [`qc/SKILL.md`](qc/SKILL.md) | `render_seek.py` (`--layout-check` + `readcheck`), `flash_check.py`, `motion_audit.py`, `slop_lint.py`, `probe_mp4.sh`, *Look-Name-Change* |
| **CC Media & Audio Sourcing + Machine Runtime Limits** | [`TOOLING.md`](TOOLING.md) & [`sourcing/openverse_fetch.py`](sourcing/openverse_fetch.py) | `gpu_vram_guard.py`, `openverse_fetch.py` (`CC0`/`PDM`/`CC-BY` + `CREDITS.md`), `freefield` local ComfyUI |

## 2. Five Non-Negotiable Craft Floors

1. **Frame 0 Is the Poster:** Never fade up from black (`YAVG > 6.0` on frame 0). Fill `60–80%` of usable frame height with one clear focal subject from `StageCore.LOOKS`.
2. **Animate What Belongs (`make-the-film` Rule):** Tell a causal change ("*this happens, so that happens*") rather than spinning static objects under moody lighting. Keep continuous living motion active (`<= 3.0s` freeze limit) or intentional `on-twos` cel boil (`StageCore.animateOnTwos`) under smooth 30 fps cameras.
3. **Readable Typography & `readcheck`:** Titles `>= 56px`, labels `>= 32px`, subtitle safe clear band (`y = 930..1045`). Register readable strings via `StageCore.claimText()` or `window.TEXTS(t)` so `render_seek.py --layout-check` enforces zero overlap and readable duration (`max(1.5s, cjk/4.5 + latin/15 + 1.5s)`).
4. **Vector Law & Log-Space Zooms:** Interpolate zooms with `StageCore.logZoom()`, and match axis, sign, and velocity across continuous transitions (`cutTheCurveExit/Entry`, `zoomThroughExit/Entry`).
5. **Visual Proof Before Scaling:** Follow **Slice -> Proof Stills (`--stills`) & `--layout-check` -> Fast Workprint (`--workprint`) -> Look-Name-Change fixes -> SFX (`build_sfx.py`) & 1080p BT.709 Master -> Final QC + Frame Inspection (`read_file`)**.

## 3. Core CLI Loop

```bash
python3 .agents/skills/aa-animation-skill/scripts/gpu_vram_guard.py --engine playwright_webgl
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --layout-check
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --stills 0,6.0,12.0 --out-dir out/stills
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --workprint --render out/workprint.mp4 --audio slice.wav
python3 .agents/skills/aa-animation-skill/scripts/build_sfx.py --cues cues.json --out audio/sfx.wav
python3 .agents/skills/aa-animation-skill/scripts/render_seek.py scene.html --shutter-subframes 4 --render out/final.mp4 --audio mix.m4a
python3 .agents/skills/aa-animation-skill/scripts/flash_check.py out/final.mp4 && \
  python3 .agents/skills/aa-animation-skill/scripts/motion_audit.py out/final.mp4 && \
  python3 .agents/skills/aa-animation-skill/scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png && \
  bash .agents/skills/aa-animation-skill/scripts/probe_mp4.sh out/final.mp4 1920x1080 30
```

## 4. Deep Style & Story References

- Narrative pacing, 6-layer shot tables & 3 Clocks -> [`references/camera-and-story.md`](references/camera-and-story.md)
- Motion personalities & optical stagger -> [`references/motion-grammar.md`](references/motion-grammar.md)
- Anti-Slop palettes & deterministic hatching -> [`references/style-recipes.md`](references/style-recipes.md)
- Blender 5.x API recipes & local ComfyUI/MoGe-2 tiers -> [`references/engine-recipes.md`](references/engine-recipes.md)
- Chiaroscuro & Disney 12 Principles -> [`references/director-pattern.md`](references/director-pattern.md)

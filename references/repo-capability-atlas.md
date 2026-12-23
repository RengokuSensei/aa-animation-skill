# Verified Source Repo Capability Atlas (`52` Local Clones · `aa-animation-skill` v5.5)

Audited directly against `/home/aditya/studio_repos/aa_animation_sources/` (`52` directories) and `references/upstream_watchlist.json` (`91` tracked entries). This prevents overlooking installed tools during production planning.

> **Mis-cloned directory alert (do NOT use):**
> - `bondery/` — unrelated personal CRM (typo); use **`bonedry/`** (pure-Rust headless rigging/kinematics).
> - `Jolteon/` — unrelated NSDI'24 networking paper; use **`jolteon-3d/`** (headless Rust 3D CPU renderer).

---

## 1. AI Video, VFX & Cloud-GPU Orchestration
| Repo | Real Capability | Wiring Status |
|---|---|---|
| **`freefield`** (`neuregex/freefield`) | **120 open-weight ComfyUI apps** (`genjutsu`, `mixed-media`, `camera-moves` / `lite`, `motion-transfer`, `video`, `video-h3`) + Modal/RunPod/Vast.ai Docker studio (`~$0.20/hr` RTX 3090). See [`freefield-and-ai-video-routing.md`](freefield-and-ai-video-routing.md). | VRAM guard wired; **cloud routing documented in v5.5** |
| **`openverse`** | Openly-licensed CC image/audio discovery + attribution. | Wired (`sourcing/openverse_fetch.py`) |

## 2. 3D Engines, Physics, CAD, Rigging & Particles
| Repo | Real Capability | Wiring Status |
|---|---|---|
| **`three-quarks`** (`Alchemist0823/three.quarks`) | High-performance GPU particle VFX library for Three.js (`quarks.core`, `three.quarks`, `quarks.nodes`, `quarks.r3f`) — trails, bursts, shockwaves, ribbons. | **Newly indexed in v5.5** *(prefer over hand-typed particle arrays)* |
| **`react-three-rapier`** | Rapier rigid-body physics for R3F/Three.js — debris collisions, shattering boulders, gravity wells. | **Newly indexed in v5.5** |
| **`sculta`** | Pure-Rust WASM polyhedral watertight CAD engine (`~1.7 MB`). | Wired (`3d/cad_mesh_bridge.py`) |
| **`RayCodes_Forma`** | Lightweight headless parametric CAD alternative to heavy `bpy` scripts. | Wired (`3d/cad_mesh_bridge.py`) |
| **`hullyeah`** | Pure-Rust WASM 3D scan/CAD mesh conditioning (`~1.0 MB`). | Wired (`3d/cad_mesh_bridge.py`) |
| **`bonedry`** | Pure-Rust WASM headless 3D+2D rigging & kinematics (`~1.5 MB`). | Wired (`3d/cad_mesh_bridge.py`) |
| **`jolteon-3d`** | Dependency-free CPU headless Rust 3D renderer (`~1 MB`). | Referenced (`3d/`) |
| **`blender-skills`** | Blender scene inspection + measurable-goal iterative editing. | Wired (`3d/SKILL.md`) |
| **`keep-warm`** | Code-generated 3D short: closed-form haze, light-sampling off, harmonic key shift. | Wired (`3d/`, `audio/`, `WORKFLOW_PLAN.md`) |
| **`teardown`** | Interactive 3D mechanical/anatomy cutaway simulator pattern. | Wired (`3d/`, `audio/`) |
| **`anatomy`** & **`anima`** | Interactive sourced isometric biology/science cutaway figures. | Wired (`2d/`, `3d/`) |

## 3. 2D Painting, Motion Styles, Diagrams & Math
| Repo | Real Capability | Wiring Status |
|---|---|---|
| **`lemo-opuscar`** | **99 code-film styles** (`core/`, `tools/`, `plugin/`). | Indexed (`2d/`, `style-recipes.md`) — *mine styles actively!* |
| **`anidoodle`** | **32 procedural drawing/timelapse/explainer styles** (every mark a function). | Indexed (`2d/`) — *mine for ink/chalk explainers!* |
| **`mg-styles-15`** | 15 code-built 10-second motion-design style harnesses (`lib/`, `harness/`). | Doc reference — *reuse timing harnesses!* |
| **`huashu-art-motion`** | Turns fine-art painting styles into moving animations. | Doc reference |
| **`p5.brush`** | Natural pencils, charcoal, markers, watercolor fills, granulation (`v3.3.2`). | Wired (`lib/vendor/brush*.js`, `2d/p5_brush_bridge.js`) |
| **`pixelfx`** | 244 pixel-art FX & animation recipes. | Doc reference |
| **`claude-drawing-skill`** | Stroke-by-stroke programmatic code drawing without image models. | Doc reference |
| **`3b1b-manim`** / **`manim_skill`** | Exact programmatic math/equation animation. | Doc reference (`2d/`, `story/`) |
| **`vox-director`** / **`vox-explainer-skill`** | Vox-style paper-collage explainers, A/B/C-roll & bake-off. | Wired (`story/SKILL.md`) |
| **`stickman-video-director`** | Automated faceless stickman storytelling shorts. | Doc reference |
| **`bang-motion`** | Anti-PPT motion-design law (`<= 2` text levels/beat). | Wired (`story/`, `WORKFLOW_PLAN.md`) |
| **`motion-skills`** / **`motionmaxxing`** | Motion-design curves, choreography & polish rules. | Wired (`references/motion-grammar.md`) |
| **`remotion-skills`** | 14 official Remotion skills (`captions`, `maps`, `markup`, `multimedia`, `render`, `studio`). | **Newly indexed in v5.5** |
| **`lottie-motion-design-skill`** | dotLottie / vector motion design skill. | **Newly indexed in v5.5** |
| **`factory-skill`** | Structured design/look/kit/process animation pipeline (`references/{des,kit,look,process}.md`). | **Newly indexed in v5.5** |
| **`tinycharts`** | Clickable hand-drawn statechart diagrams. | Wired (`2d/`) |
| **`SeeCode`** | Code-to-visual explainer helper. | Wired |
| **`antialgorithm`** | Reject cliché first creative picks before building. | Wired (`story/SKILL.md`) |
| **`make-the-film`** | Short-film pacing & narrative craft discipline. | Wired (`story/`, `SKILL.md`) |
| **`roblox-in-this-town`** | Vertical short-form story format. | Doc reference |

## 4. Video Editing, Compositing & Shot Polish
| Repo | Real Capability | Wiring Status |
|---|---|---|
| **`effectcraft`** | Free open-source native Rust/browser compositor (**308 effects, expressions, 3D cameras/lights, render queue**). | **Under-used — newly highlighted in v5.5!** |
| **`OpenMontage`** | Open-source montage skills (`core`, `creative`, `pipelines`, `meta`). | **Newly indexed in v5.5** |
| **`Orkas-VideoStudio`** | Open-source MCP/shell AI video editor for coding agents. | **Newly indexed in v5.5** |
| **`hyperframes`** | HTML-to-video editor & export ecosystem. | Wired |
| **`video-shotcraft`** | Full `shot-polish/` compare-sheet pipeline + `references/{aesthetic-rules,music-beat-sync,sound-design,sfx-sourcing,final-review}.md`. | Wired — *use `shot-polish/` & `music-beat-sync.md`!* |
| **`cinematic-skill`** / **`cinematic-skills`** | Camera language, shot planning, still-to-film pacing. | Wired (`references/camera-and-story.md`) |
| **`claude-shorts`** | Longform-to-shortform vertical repurposing. | Wired (`story/SKILL.md`) |
| **`happy-skills`** | Video/dev/utility helper skills (`skills/{video,dev,utils}`). | **Newly indexed in v5.5** |

## 5. Audio, SFX & Forced Alignment
| Repo | Real Capability | Wiring Status |
|---|---|---|
| **`earshot`** | Agent-calibrated procedural sound-effect synthesis cues. | Wired (`scripts/build_sfx.py`) |
| **`Clipwing-skills`** | `real-sfx` + `hyperframes-to-after-effects` bridge. | **Newly indexed in v5.5** |
| **`librosa`** | Beat tracking, spectral/onset music analysis. | Wired (`audio/SKILL.md`) |
| **`whisperX`** | Word-level forced alignment (English/Hinglish VO timing). | Wired (`scripts/extract_audio_slice.py --whisperx`) |

## Watchlist-Only (Not Cloned Locally — Patterns Distilled)
Includes `blixvip/html-anime` (24fps cel/sakuga rules), `scrolltide/ai-studio-skill`, `blader/humanizer` (`v5.0.2`), `cathrynlavery/diagram-design`, `Aaryan1524/Visualize`, `debpalash/VoiceStudio` (AGPL-3.0), `mrdoob/three.js` (vendored minified in `lib/vendor/`), `ManimCommunity/manim`, `motion-canvas/motion-canvas`, `remotion-dev/remotion`, `ahujasid/mcp-for-blender`, and heavy cloud 3D/motion models (`TRELLIS`, `Hunyuan3D-2`, `PartPacker`, `UniRig`, `HY-Motion-1.0`, `HunyuanWorld-1.0`, `sam-3d-objects`).

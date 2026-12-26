# Verified Source Repo Capability Atlas (`61` Local Clones · `aa-animation-skill` v5.7)

Audited directly against `/home/aditya/studio_repos/aa_animation_sources/` (`61` non-empty directories) and `references/upstream_watchlist.json` (`101` tracked entries). This prevents overlooking installed tools during production planning.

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

## 6. Newly Added in `v5.6` (2026-12-24 — User-Fed Repos & Character Rig Ecosystem)

### Local Clones Verified in `/home/aditya/studio_repos/aa_animation_sources/`
| Repo | Size / Files | Real Capability | Wiring |
|---|---|---|---|
| **`shutter`** (`shutter-motion/shutter`, MIT) | `8.7 MB` / `81` files | **36 pure-code CSS3D/SVG motion templates** (`templates/{1..5}-*.html`, `window.renderAt(t)`) + **6 decoupled themes** (`ivory-bronze`, `obsidian-champagne`, `glacier-silver`, etc.) — optical blade wipes, 6-blade iris shutter, Z-depth peel, odometer, radar sweep, causal topology | Read target `templates/*.html` directly for Act 1–8 upgrades! |
| **`dynamic-article`** (`parkavenue9639/dynamic-article`) | `4.3 MB` / `40` files | Deterministic 24s `window.seek(t)` editorial explainer syncing prose highlights directly to SVG nodes (`prose` preprint / `schematic` material / `hybrid`) + `scripts/check.py` | Ideal for explaining scientific papers/notes (Saha 1920, Payne 1925, Asplund 2021)! |
| **`motion-prompts`** (`maning636/motion-prompts`) | `31 MB` / `713` files | **600 free motion prompts** + **10 runnable HTML templates** & preview GIFs *(full 1,047 template pack lives online)* | Reference prompt library for transition/card choreography |
| **`gpt6-html-video-skill`** (`maeheelam-beep/gpt6-html-video-skill`) | `8.7 MB` | `skills/video-director/SKILL.md` + `examples/{typography,interface}/film.js` + `render.mjs` seekable HTML-to-MP4 director harness | Reference patterns for clean `render(t)` timing |
| **`ai-video-gen`** (`Songhonglei/ai-video-gen`) | `4.9 MB` / `92` files | Next.js HTML/image storyboard agent architecture with single-shot regen & resume | Architectural reference |
| **`YouTube-AI-Motion-Graphics`** (`sirioberati/YouTube-AI-Motion-Graphics`) | `20 MB` / `229` files | YouTube motion-graphics studio: `AGENTS.md`, `boards/`, `prompts/`, `skills/`, `tools/`, `checks.md`, `START-HERE.md` | Cloned & ready for beat boards + QC checks! |
| *API-audited online (no local bloat):* | — | `blixvip/html-anime` (`36.7 MB`, MIT) & `nolangz/skills` (`58.4 MB`) — see Section 7 below & [`curated-sites-and-resources.md`](curated-sites-and-resources.md) | Confirmed live + full trees audited |

### Built-In Modular Character Rig (`lib/motion_engine/character/`)
- **`ik.js`** — analytic 2-bone IK solver (`solve2BoneIK`), `onTwos(t, 12)` cel boil, `blendPose`, damped `followTrail` spring wave
- **`parts.js`** — isolated body-part functions (`drawLeg`, `drawTorso`, `drawArm`, `drawHead`, `drawProp`, `drawScarfOrTail`) with rim-light cel shading, blinks, gaze tracking, talk visemes, and period hats/props (`prism`, `flame`, `glassPlate`, `notebook`, `pointer`, `chalk`, `telescope`, `foilCoil`)
- **`presets.js`** — 11 reusable historical scientist rigs (`fraunhofer`, `kirchhoff`, `bunsen`, `draper`, `janssen`, `saha`, `payne`, `russell`, `leighton`, `fossat`, `narrator`)
- **`motions.js`** — composable IK motion clips (`idle`, `walk`, `inspect_prism`, `burn_flame`, `hold_plate`, `peer_scope`, `point_sky`, `write_board`, `eureka`, `debate`)
- **`index.js`** — unified `CharRig.draw(ctx, { who, action, x, y, scale, facing, t, twos, speaking, monoAccent })` supporting both **Normal Full-Color** and **Gate-1 B&W + 1 Accent**!

### External Character Rig & NVIDIA Motion Ecosystem (Reference / Cloud Tier)
| Repo | Tier | Role |
|---|---|---|
| **`nv-tlabs/kimodo`** (NVIDIA Research) | Cloud CUDA | Kinematic motion diffusion (text + waypoints + keyframes → SOMA / SMPL-X `.npz`) |
| **`NVlabs/ProtoMotions`** (NVIDIA) | Cloud CUDA | Physics-based character simulation & RL retargeting (Newton / MuJoCo / IsaacLab) |
| **`NVIDIA/Audio2Face-3D-Training-Framework`** | Cloud CUDA | Audio-driven 3D facial animation & lip-sync SDK + Maya/UE plugins |
| **`nv-tlabs/ardy`** & **`NVlabs/motionbricks`** | Cloud CUDA | Real-time continuous steering & modular motion primitives |
| **`rigby2d/rigby2d`**, **`1j01/skele2d`**, **`iduu/grokbot-animation`** | Local JS/SVG | Open-source 2D skeletal rigging, IK, and procedural SVG animation blueprints |
| **`wrong-nebula/bonedry`** *(already cloned locally!)* | Local WASM (`0` VRAM) | Pure-Rust 2D/3D rigging, SDLS IK, XPBD cloth, swept collision lint & `.anim.svg`/`.spine.json` export |

---

## 7. Newly Added in `v5.7` (2026-12-24 — OpenIK Ports, Story-Craft Repos & Live Site Atlas)

See [`curated-sites-and-resources.md`](curated-sites-and-resources.md) for all verified live demo URLs and [`visual-comprehension-and-sync.md`](visual-comprehension-and-sync.md) for the Mute-Test & `clauses.json` law.

### Newly Cloned Local Repos (`5` Compact Code Repos — Total `61` Local Clones)
| Repo | Size / Files / HEAD | Real Capability | Wiring |
|---|---|---|---|
| **`openik-unity`** (`WouterApts/openik-unity`, MIT) | `8.2 MB` / `290` files / `0233c65` | FABRIK, CCD, Damped Least-Squares Jacobian, Multi-FABRIK tree, Two-Bone IK with pole + soft reach, Hinge, elliptical Ball-Socket swing/twist, Slider constraints | **Ported natively!** → `lib/motion_engine/openik_3d.js` (Three.js/JS), `character/ik.js` (`softenReach`), & `lib/blender5/openik_rig.py` (Blender 5.2+) |
| **`animate`** (`cth9191/animate`, MIT) | `19 MB` / `114` files / `7e5eb56` | **7 style plug-ins** (`cut-paper`, `crosshatch`, `riso`, `sketchbook`, `math`, `pixel`, `isometric`), `craft.md`, `grammar/{STORY,FRAME,FORMATS}.md`, voice-clock `faster-whisper` sync, `review.mjs` phone-scale & dead-beat checks | **Distilled into `v5.7` Law 10** (`visual-comprehension-and-sync.md`) |
| **`ai-3d-animator-skill`** (`matinsizen/ai-3d-animator-skill`, MIT) | `8.3 MB` / `54` files / `9f3a91f` | **14 art style bibles** + **5 dual Three.js + Blender rigged models** (`human`, `cat`, `jet`, `robot`, `car`), 12-principle exact frame timing charts, sound kit & QA checklist | Indexed for `3d/` & `qc/` + live Style Lab link |
| **`The-Pelican-Test`** (`RoyceBella-commits/The-Pelican-Test`, MIT code) | `5.7 MB` / `116` files / `d325006` | **20 art-history styles** sharing one parametric rig across seamless frame borders, era-adaptive Web Audio score, deterministic `p5.brush` | Reference for shared-rig multi-era transitions |
| **`grokbot-animation-anatomy`** (`ArvinYin1/grokbot-animation-anatomy`, MIT) | `3.1 MB` / `76` files / `debd416` | Zero-dep procedural SVG avatar engine (`grok-player.js`), 192-ray radial morph, 28 Bézier clips × 6 tracks, 120 Hz semi-implicit Euler springs, Rodrigues sphere eyes, 53 states & online editor | Reference for expressive procedural avatars/icons |

### API-Audited Heavy / Online-First Repos (Skipped Full Local Clone to Protect Disk)
| Repo | Size / License | Key Value & Live Site |
|---|---|---|
| **`sevenevesai/riso-windowseat`** | `52.2 MB` / MIT (`★332`) | Single-HTML procedural risograph films + `riso-film`/`riso-still`/`riso-score` skills + `check-film-invariants.py` · [seveneves.ai/riso](https://seveneves.ai/riso/) |
| **`remi-kailli/blender-procedural-animation-skill`** | `57.2 MB` (`★251`) | Multi-agent Blender 3D pipeline (golden poses, hands, contacts, `hand_audit.py`, `probe_pair.py`; cites `rhubarb-lip-sync`) · [kail.li/en](https://kail.li/en) |
| **`maxliebscher/animaJS`** | `214.7 MB` / MIT (`★181`) | **151 animated animals** for Three.js / WebGPU / WebGL 2 · [maxliebscher.github.io/animaJS](https://maxliebscher.github.io/animaJS/) |
| **`chanlyccc/VibeFilming`** | `147.4 MB` / MIT (`★125`) | Music video director routing Seedance, Blender, Three.js, WebGL + FFmpeg (`BEAT_SYNC.md`, `DIRECTOR_GUIDE.md`) · [chanlyccc.github.io/VibeFilming](https://chanlyccc.github.io/VibeFilming/) |
| **`illodev/drawn-by-code`** | `2,809.4 MB` (`★114`) | **Do NOT full-clone!** 25+ JS style skills (`style-engraving`, `style-blueprint`, `style-clay3d`, `style-micrograph`, `style-paper-cutout`) + interactive **SOMA** / **Angio** labs · [illodev.github.io/drawn-by-code](https://illodev.github.io/drawn-by-code/) |
| **`blixvip/html-anime`** | `36.7 MB` / MIT (`★293`) | Shot-sheet → HTML anime engine (`harness/film.js`, `render-film.mjs`, `examples/moonlight-promise.json`) · [blixvip.github.io/html-anime](https://blixvip.github.io/html-anime/) |
| **`nolangz/skills`** | `58.4 MB` (`★3`) | Vibe-motion skills (`disney-animation-rule-skill`, `svg-assembly-animator`, `threejs-earth-render`, `light-spotlight-render`, `ruler-progress-render`) + cites `vibe-motion/threejs-boids` |

### Built-In `OpenIK` Cross-Engine Ports (`v5.7`)
- **`lib/motion_engine/openik_3d.js`** — Zero-dep JS/Three.js port of `openik-unity`: `solveTwoBoneIK3D`, `solveFABRIK3D`, `solveCCD3D`, `solveMultiFABRIK3D`, `softenReach`, `clampHinge`, `clampSwingEllipse` (right-handed Y-up: pitch=X, yaw=Y), `clampTwistZ`, `applyToThreeObjects`.
- **`lib/blender5/openik_rig.py`** — Blender 5.2+ armature constraint builders (`add_two_bone_ik`, `add_hinge_limits`, `add_ball_socket_limits`, `add_slider_limit`, `add_track_to`) + standalone pure-Python `solve_fabrik_3d` + `bake_fabrik_object_chain` (channelbag-safe, `bpy_52_lint: CLEAN`).
- **`lib/motion_engine/character/ik.js`** — Upgraded with OpenIK exponential `softenReach` easing (prevents snapping at full arm/leg reach).

---

## 8. Newly Added in `v5.8` (2026-12-24 — 3D Human Actor Rig, `CharAI`, `animation-styles` & Active-Engine Audit)

See [`active-engine-wiring.md`](active-engine-wiring.md) for the honest audit of which engines are **actually imported** vs **reference-only**.

| Repo / Kit | Size / License | Real Capability | Wiring |
|---|---|---|---|
| **`lib/three_kits/human_actor_3d.js`** *(built-in)* | Native ES module | Articulated Three.js human (tailored frock coat, waistcoat, cravat, brass buttons, glasses, blinking eyes, brows, coat tails, palms/thumbs) driven live by **`openik_3d.js`** Soft Two-Bone IK | **Active in EP02 Act 1 3D Prototype!** |
| **`CharAI`** (`riponcm/CharAI`, Apache-2.0) | `153 MB` / `582` files | Zero-dep side-view 2D human engine (`dist/char.js` + `<char-stage>` + `.char` scripts) — hair/scarf physics, moods, lip-sync, two-character hugs/handovers · [riponcm.github.io/CharAI](https://riponcm.github.io/CharAI/) | **Top 2D upgrade** over boxy `CharRig`! |
| **`animation-styles`** (`deenukhan/animation-styles`, MIT) | `73 MB` / `120` files | **39 Remotion code-drawn animation styles** (chai film benchmark: whiteboard, chalk, woodcut, engraving, stained glass, cel anime, claymation, lidar, glass product) | Reference style catalog |
| **`stick-figure-shorts`** (`deenukhan/stick-figure-shorts`) | `928 KB` / `27` files | Act-every-idea-out story shorts (zero fact cards, moody 1-light sets, plain subtitles) | Reference story grammar |
| **`drawn-by-code` (sparse)** & **`VibeFilming`** | `12 MB` / `50 MB` | Sparse code/skills checkout of `drawn-by-code` (saved `2.79 GB`!) + full `VibeFilming` beat-sync director | Now locally readable |
| *External Three.js IK/VRM refs (web-audited):* | — | `pixiv/three-vrm` (VRM humanoid/spring bones/expressions), `mehulcode12/vid2anim` (video mocap → Mixamo/VRM/Three.js), `upf-gti/IK-threejs` (CCD/FABRIK), `V-Sekai/three-vrm-1-sandbox-mixamo` | Logged for GLB/VRM avatar upgrades |

---

## 9. Newly Audited Repos (`v6.1` · 2026-12-26 — Motion, Blender, Shaders, GameDev & Multi-Agent)

All 9 repositories were audited live via the GitHub API (`stars`, `SPDX license`, `pushed_at`, and `README`).

| Repo | Stars / License / HEAD | Real Capability & Studio Value | Wiring Status |
|---|---|---|---|
| **`mrdoob/three.js`** | `★122,711` / MIT / `2026-12-24` | Core JS/WebGL/WebGPU 3D library powering planets, Parker spiral, rings, post-processing | **Active core** (vendored `lib/vendor/`) |
| **`nexu-io/openmotion`** | `★20,952` / Apache-2.0 / `2026-12-26` | Open-source Claude Motion & CapCut alternative — **turns a reference video into editable motion timeline** (Node 22.18+) | **HIGH priority** — study reference-to-motion remixing! |
| **`gamedev-skills/awesome-gamedev-agent-skills`** | `★18,151` / Apache-2.0 / `2026-12-20` | **82 game-dev agent skills across 12 engines** (Three.js, Godot, Blender, shaders, cameras, playtest loop) | **HIGH priority** — install/mine Three.js + Godot + shader skills! |
| **`OrchestratorInc/agent-orchestrator`** | `★16,203` / Apache-2.0 / `2026-12-26` | Desktop fleet orchestrator to plan, run & supervise parallel coding/build agents | Architectural ref for multi-act parallel builds |
| **`godotengine/godot`** | `★122,830` / MIT / `2026-12-22` | Lightweight multi-platform 2D/3D real-time engine (great candidate for future **Android/mobile** renderer!) | Candidate for mobile studio / real-time cutscenes |
| **`higgsfield-ai/skills`** | `★2,257` / MIT / `2026-12-06` | Markdown agent skills (`v0.14.0`) for AI video/camera scoring workflows (`npx skills add higgsfield-ai/skills`) | Reference *(cloud API required for generation)* |
| **`mromidev/claude-blender-skills`** | `★448` / MIT / `2026-10-25` | **3 complete realistic Blender workflows** (`blender-film` FPV + clay reveal, `blender-forest` scatter, `blender-car-film` multi-cam 5-8h→1h) with real Python scripts! | **HIGH priority** — mine clay-reveal & render-speedup scripts for Blender 5.3! |
| **`MasatoMakino/threejs-shader-materials`** | `★361` / MIT / `2026-12-25` | Ready-to-import **ES6/TS Three.js shader material library** (`@masatomakino/threejs-shader-materials`) | **HIGH priority** — atmospheric rim, hex, Fresnel, dissolve & wave shaders! |
| **`amirmushichge/blender-cinematic-loops`** | `★116` / **`NO LICENSE`** / `2026-12-12` | Seamless 6-sec Blender loop + geometry/wireframe/tracking/lighting pass-breakdown workflow | **Pattern-ref ONLY** *(no SPDX license — do not copy source code!)* |

---

## 10. Newly Added in `v6.2` (2026-12-26 — Pure-CPU C++ 3D Styles & Retention Playbook v2)

| Repo / Upgrade | Size / License | Real Capability & Studio Value | Wiring Status |
|---|---|---|---|
| **`petergpt/cpp-3d-styles`** *(local clone)* | `141 MB` / **MIT** (`g++ 13.3.0` verified!) | **630 searchable procedural C++ 3D style recipes** (`styles.py` + offline `index.sqlite`), **16 longer reference films** (`sora-in-cpp`, `night-shift`, `twelve-steps-from-the-sea`, `parkour`), **`check_bones.cpp`** rigid-bone drift verifier (`1%` shutter tolerance), and 8 directing/motion/optics laws — **100% pure CPU, zero GPU/VRAM!** | **Active reference & CLI** → [`cpp-3d-styles-playbook.md`](cpp-3d-styles-playbook.md) |
| **`storytelling-and-humanizer-rules.md` (v2)** | Built-in | Added **5 Verified Audience-Retention Mechanics** from verbatim YouTube transcripts (`Because Science`, `GetsetflySCIENCE`, `Nitish Rajput`) + expanded automated lint check regex (catches Devanagari English terms & staged Hindi openers). | **Active** → [`storytelling-and-humanizer-rules.md`](storytelling-and-humanizer-rules.md) |

---

## 11. Newly Added in `v6.3` (2026-12-26 — `krisuuu2` Material Styles, Realism Checklist & Full Skill Interconnect)

| Repo / Module | Size / License | Real Capability & Studio Value | Wiring Status |
|---|---|---|---|
| **`krisuuu2/realistic-3d-prompt`** *(local clone)* | `1.4 MB` / **MIT** | **10-step zero-asset Three.js realism checklist** (ridged+fBm `500×500` displacement, separate cliff mesh, height+slope shader, alpha-cut foliage, `10k+` `InstancedMesh`, `4096` cool-blue shadows, backlit SSS, planar Fresnel water, animated normals, localized golden-hour mist, selective bloom + ACES). | **Active** → [`material-styles-and-realism.md`](material-styles-and-realism.md) |
| **`krisuuu2/code-animation-skill`** *(local clone)* | `1.8 MB` / **MIT** | **10 material-native code styles** (`Clockwork Macro`, `Living Woodblock`, `Claymation`, `Light Painting`, `Tiny World`, `Pop-Up Book`, `Blown Glass`, `Folk Art`, `Living Oil Paint`, `Knitted World`), 4 full runnable films, **Blender 5.2 Cycles presets + 7 traps**, `timeline.py` asserts, `ROUNDS.md`, fast-motion burst sheet, and **`accum.js`!** | **Ported offline!** → [`../lib/three_kits/accum_post.js`](../lib/three_kits/accum_post.js) + [`material-styles-and-realism.md`](material-styles-and-realism.md) |

---

## 12. Newly Added in `v6.4–v6.5` (2026-12-26 — Measured Cycles Benchmark & Link-Only Companion)

| Repo / Module | Size / License | Real Capability & Studio Value | Wiring Status |
|---|---|---|---|
| **[`low-vram-cycles-recipe.md`](low-vram-cycles-recipe.md)** | Built-in | Real measured **`Colab T4 (15 GB)` vs `GTX 1650 (4 GB)`** Cycles benchmark (`610.7 MB` Blender peak VRAM, opposite OIDN rule: T4 `OPTIX + GPU OIDN` `10×` faster vs GTX 1650 `CUDA + CPU OIDN` `23%` faster, Blender `5.3.0` `Scene.node_tree` break, Logo Wipe rule). | **Active** (`v6.4`) |
| **`codesiddhant/3d-animator-lite`** *(external link ONLY)* | `166 MB` clone (`260 KB` skill) / **Proprietary All-Rights-Reserved** *(free for personal/client output; **strictly NO redistribution, rewriting, or bundling!**)* | Atmospheric single-sentence looping Three.js `r185` scenes (paper lanterns, golden wave paper boat, lighthouse storm, red umbrella). **Also links companion [`animated-3d-character-maker`](https://github.com/codesiddhant/animated-3d-character-maker)** (check its license separately before use!). | **Local-only standalone CLI** — **ZERO files/code copied into `aa-animation-skill`!** For open MIT accumulation rendering in this repo, use [`../lib/three_kits/accum_post.js`](../lib/three_kits/accum_post.js). |

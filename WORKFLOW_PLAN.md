# Master Video Production Plan & Hardware-Safe Operating Protocol (`v6.3`)

Follow this exact 7-phase plan on **every** documentary, explainer, launch reel, or short so quality stays cinematic, the user approves the look early, and the laptop (**i7-11800H · GTX 1650 Max-Q 4 GB VRAM · 16 GB RAM**) never thrashes or runs out of VRAM.

---

## Phase 0 — Asset, Skill & Hardware Preflight (ALWAYS FIRST)

Never write animation code or launch Blender before checking what already exists:
1. **Scan existing assets:** Check `02_assets/`, `03_blender_scenes/`, `03_motion_studio/`, `05_renders/`, and `ASSET_REGISTRY.md` for reusable models, audio stems, depth maps, fonts, and rigs.
2. **Probe available runtimes:**
   ```bash
   python3 .agents/skills/aa-animation-skill/scripts/gpu_vram_guard.py --engine blender
   python3 .agents/skills/aa-animation-skill/3d/cad_mesh_bridge.py --probe
   ```
   Check whether `Blender 5.2+` (Flatpak NVIDIA offload), `Sculta`/`Hullyeah`/`BoneDry` (WASM), `~/work/video-system` (`Kokoro` ONNX), `Playwright`, and `FFmpeg` are ready.
3. **Check disk & session health:** Confirm free disk space (HDD/NVMe) and run `check_antigravity_health.sh` at session start.

---

## Phase 1 — Story, Fact-Check, "Aha Moment" & Anti-Algorithm Pass

See [`story/SKILL.md`](story/SKILL.md):
1. **Research & Fact Sheet First:** Gather verified numbers, dates, and sources (`facts_to_verify`). Drop or soften any disputed figure before scripting.
2. **Find the "Aha Moment" & Misconception (`manim-composer`):** Write one sentence naming what the viewer wrongly assumes *before* the video and what clicks *after*.
3. **Reject the First Average Idea (`antialgorithm`):** Pause and name the cliché version everyone has seen (e.g., glowing purple text on dark box, generic Ken Burns slideshow), then deliberately pick a sharper physical visual metaphor.
4. **Build the Beat Map (`vox-director` / `toon-story`):**
   - Pick the right narrative arc (`how_it_works`, `timeline`, `pas`/`bab`, `man_in_hole`).
   - Hook in `<= 3–4s` with a concrete number or striking physical image.
   - Humanize every spoken line ([`references/storytelling-and-humanizer-rules.md`](references/storytelling-and-humanizer-rules.md) — **YouTube retention playbook v2** + `blader/humanizer` v5.0.2 + automated lint check `0` hits).
   - **Mandatory User Gate 1:** Confirm the script/beat map before locking TTS voiceover.

---

## Phase 2 — Color-Mode Ask, Closed Color Script & Mandatory 3-Gate Approval

> **PERMANENT 3-GATE USER LAW (NON-NEGOTIABLE):**
> 1. **Gate 1 — Ask Color Mode BEFORE ANY Preview (ZERO EXCEPTIONS):** Even for kit demos, smoke-tests, or `style_gallery.py` preview sheets, always ask first: **Normal Full-Color** OR **B&W Chiaroscuro Ink + 1 Accent Color** (`mono_crimson` / `mono_amber` / `mono_cyan`, matched to `/mnt/adi/send.recive/ai img style/` with **`1–5%` spot-accent pixels** and zero sepia/tinted wash).
> 2. **Gate 2 — Show Rendered Preview Images BEFORE Any Video:** Generate and show still images of every major beat (never jump straight to video).
> 3. **Gate 3 — Render Video ONLY After Approval:** Proceed to full video rendering only once the user likes the shown stills (or after revising them).

1. **Default House Preference — Monochrome Chiaroscuro Ink + 1 Accent Color (`mono_crimson` / `mono_amber` / `mono_cyan`):**
   - Pure black `#070708` shadows, bone parchment `#F0EBE1` negative space, directional woodcut cross-hatching, halftone dots, crisp tapered brush ink, and **only `1–5%` chromatic pixels** in **one single accent hue** (matched quantitatively to `/mnt/adi/send.recive/ai img style/` — median `1.0%`, mean `4.6%`).
2. **`html-anime` Cel & Timing Contract (`24 fps`, closed color script):**
   - Only hexes declared in the chosen `StageCore.LOOKS` script may appear (`ink`, `surface`, `bg`, `muted`, `accent`).
   - Hard-edged chiaroscuro shadow shapes, tapered contour ink (no soft airbrush blurs), **one practical light**, and **one expensive sakuga shot** (8 unique drawings + impact smear/inverted frame + straight speedlines); all other shots stay locked/poised (3 drawings, `100% → 106%` slow hold push, `>= 12`-frame settle).
   - Never fade a hero subject in from `opacity: 0` — cut cleanly on action.
3. **Generate Real Preview Screenshots** using **either**:
   - Quick single-frame renders from our actual code engines (`render_seek.py --stills ...`, WebGL2 GLSL ink shaders, `sculta.mjs --render`, or `~/work/video-system`), **and/or**
   - Concept keyframe images generated with the **Gemini / Nano Banana `image-generator` subagent** (clearly labeled as hybrid concept art, paired with `depthShot.js` 2.5D parallax).
4. **Tile Them Into One Comparison Sheet (`scripts/style_gallery.py`)** and **STOP** until the user approves the images or requests tweaks!
   ```bash
   python3 .agents/skills/aa-animation-skill/scripts/style_gallery.py \
     --item "A · Watercolor & Ink" out/opt_a.png \
     --item "B · Exploded 2:1 Diagram" out/opt_b.png \
     --item "C · 3D Cutaway (Blender)" out/opt_c.png \
     --item "D · Vox Paper Collage" out/opt_d.png \
     --out out/style_options.png
   ```
4. **Mandatory User Gate 2:** Show `out/style_options.png` via chat/artifact and wait for the user's pick before producing all shots.

---

## Phase 3 — Visual Grammar Matrix (When to Use Diagram vs. Visual Animation vs. 3D)

Use **motivated cuts** and match every sentence to the single visual form that explains it fastest:

> **ENGINE-TRUTH RULE (`v5.2` — Hard-Won Lesson):** Static AI images + `depthShot.js` 2.5D parallax + dark cuts **cannot** show a subject physically forming, peeling open, imploding, or warping space. Whenever the narration is a **continuous transformation** (e.g., *nebula → star → cutaway → supernova → black hole*), default to **One-Take Raymarched WebGL2 GLSL** (fast, `~3–4 min` @ `1080p24` on `4 GB` VRAM, zero cuts) or **Blender 5.2+ EEVEE**. Reserve `Option C · Mix` strictly for discrete multi-concept diagrams, posters, and archival plates.

> **PROCESS-CHAIN & 3-LAYER WORLD FLOOR (`v5.3` — Benchmark Gap Fix):**
> 1. **No Skipped Physical Stages:** Write an explicit transition chain table *before* coding. `motion_audit.py` only detects frozen pixels — it **cannot** catch jumping straight from a blurry nebula to a finished star, or popping from a dot ring straight into a black hole! Every stage must conserve matter, particles, radius, and angular momentum into the next.
> 2. **No Lone Sphere in Empty Void:** Compare every preview still against `ref_1` multi-engine 3D benchmarks (foreground parallax/debris, rich multi-part midground geometry via `Three.js InstancedMesh` / `Blender 5.2+`, background atmospheric depth, rim light + selective bloom via `3d/three_post.js`).
> 3. **Use Real Installed Libraries First:** Load `lib/vendor/three.module.min.js` + `3d/three_post.js` + `lib/motion_engine/stage_core.js` + `lib/vendor/katex.min.js` rather than hand-coding bare monolithic fragment shaders + plain `ctx.fillRect` labels.
> 4. **Honest AI Video-Gen Boundary:** Full painterly anime character fights (like Seedance/Kling/Wan/Veo) require **diffusion I2V video-generation models** (`16–24+ GB` cloud VRAM or external API), **not** hand-coded Three.js scripts.
> 5. **FreeLLMAPI Second-Opinion Check:** Optionally consult `2–3` shortlisted specialists via `scripts/consult_freellmapi.py` (`references/freellmapi-consultation.md`) — **treat output strictly as advisory hypotheses, never ground truth.**

| What the Narration Is Doing | Best Visual Tool | Why It Beats Other Options |
|---|---|---|
| **Continuous physical transformation** (star/planet formation, collapse, explosion, metamorphosis) | **One-Take Raymarched GLSL** (WebGL2 single shader, `references/engine-recipes.md §7`) | Zero cuts, true 3D morphing, analytic CSG cutaways, curved-ray lensing, `0%` still ratio, runs locally in `4 GB` VRAM |
| **Explaining structure, layers, pipelines, causes, or system anatomy** | **Diagram:** `DiagramKit` (`2:1` exploded axonometric), editorial SVG (`<= 9` nodes, `1–2` focal accents, zero shadows), or `Aaryan1524/Visualize` cutaway | Removes distracting spectacle; horizontal leaders and step reveals let the viewer trace mechanisms in 1 second |
| **Deriving equations, scaling laws, proofs, graphs, orbits** | **Math Vector:** `Manim` (`manim-composer` + `manimce`) or `KaTeX` + `StageCore.drawPolylineProgress` | Continuous algebraic morphing shows *why* variables change rather than flashing static formulas |
| **Showing historical evidence, archives, maps, newspapers, quotes** | **Editorial Collage / 2.5D:** `Vox` paper-collage (`vox-director`) or `depthShot` (`MoGe-2` / `Depth-Anything-V2` + `px/py/pz` dolly) | Grounds claims in real artifacts while subtle parallax keeps the frame alive |
| **Telling a human story, humor, emotion, or historical anecdote** | **Character 2D / 2D-in-3D:** `video-system/toon` (`1080x1920`), `CartoonRig` / `DoodleRig` (`12 fps` on-twos cel boil under `30 fps` camera), or `claude-animated-shorts` (2D inked cards inside Three.js 3D world) | Facial snaps (2-frame blink before expression change) and silhouette acting carry empathy cheaply with zero heavy raytracing |
| **Poetic intros, chapter openers, hand-crafted painterly beats** | **Painterly 2D:** `p5.brush v3.3.2` standalone (`2d/p5_brush_bridge.js`) or `JohnHeibel/ClaudeAnimationBase` / `cloveric` procedural strokes | Breaks sterile vector monotony with pigment granulation, hatching, and textured paper |
| **Mechanical parts, precision gears, enclosures, instruments** | **WASM CAD -> 3D:** `Sculta` / `Forma` (`5–60 ms` watertight `.glb`), conditioned via `Hullyeah`, rigged via `BoneDry` | Exact involute gears, chamfers, and zero non-manifold holes without touching heavy GPU pipelines |
| **Isometric machine / planet interior cutaway (`v6.1`)** | **`anatomy` sandwich (`references/anatomy-isometric-machines.md`)** + **`cpp-3d-styles` `#52/#527`** | Sandwiched WebGL shader core + crisp SVG callouts (`line ends: 0`) beats blurry volumetric fog |
| **Pure-CPU / Zero-GPU 3D style scenes & Android lane (`v6.2`)** | **`petergpt/cpp-3d-styles`** ([`references/cpp-3d-styles-playbook.md`](references/cpp-3d-styles-playbook.md)) | `630` searchable `g++ -O2` recipes (`#06/#25/#40/#52/#66/#69/#583/#619`), zero GPU/VRAM/Chromium! |
| **Zero-asset realistic terrains, woodblock & light painting (`v6.3`)** | **`krisuuu2` 10-step realism & 10 material styles** ([`references/material-styles-and-realism.md`](references/material-styles-and-realism.md)) | Pairs directly with **`lib/three_kits/accum_post.js`** (Halton AA, shutter blur, `mode: 0` flat print!) |
| **Cosmic scale, planets, lighting drama, optical cutaways, hero reveals** | **Cinematic 3D:** `Blender 5.2+` (EEVEE `16–32` smp + `AgX`; `Khronos PBR Neutral` for glass!) or `Three.js` + `three_post.js` / `accum_post.js` | True rim light, physical parallax, terminator shadows, and emotional weight |
| **Scrollable interactive web companion / launch film** | **Dual Bridge:** `scrolltide/ai-studio-skill` + `aa-web-skill` | Turns the same visual assets into a scroll-driven interactive page (`?motion=static` accessible) |

**Transition & Pacing Rules:**
- **1 idea per shot** (`1.0–3.5s` for hooks/shorts; `3–8s` for documentary beats; meaningful causal change every **`2–4s`**). Max **2 text hierarchy levels** per beat (`bang-motion` Anti-PPT rule: one hero number/line + one world label).
- **Audio-Locked `clauses.json` Sync (`v5.7`):** Never use blind `w:` weights on voiced stems; anchor every named object/year/discovery to exact WhisperX or silence-trough timestamps (`±1.0s`). Pass the **Mute Test** (`references/visual-comprehension-and-sync.md`) before full rendering.
- **Hard cuts** by default; **4–6 frame directional/zoom whips** (`toon/stage/whip.py` or `StageCore.cutTheCurveExit/Entry`) only on time/place jumps; **match axis, sign, and velocity** across continuous seams.
- **Channel Logo Wipe on Major Act Seams (Permanent Rule, 2026-12-26):** At every Intro/Trailer → Act 1 and Act → Act `[PAUSE]` boundary, overlay the transparent VP9 logo wipe (`-c:v libvpx-vp9 -i EP01_LOGO_WIPE_TRANSPARENT.webm`, `1.608s`, cut hidden at peak full-frame coverage `~0.80s`!).
- **No static holds `> 3.0s`**, except intentional comic/reveal beats (max 2 per film).

---

## Phase 4 — Narration, Voice, Score & Sound Physics

1. **Lock Voice BEFORE Final Animation:**
   - Local exact-timing TTS: `Kokoro` ONNX (`~/work/video-system/audio/narrate.py` — extracts exact word/phoneme spans from the `/encoder/Gather_output_0 -> duration` tensor!).
   - Local expressive voice-cloning option: `debpalash/VoiceStudio` (*note: AGPL-3.0 license; check before commercial client use*).
   - External/recorded voiceover: `scripts/extract_audio_slice.py --analyze --beats --whisperx` (`Hinglish`/English forced alignment).
2. **Music Tells the Same Story as Light (`keep-warm` rule):**
   - Shift harmony / mode when temperature or insight shifts (e.g., D minor -> D major by 1 semitone on a discovery or sunrise).
   - Brief breath/drop (`0.15–0.5s` music silence) right before the hero reveal.
3. **Selective Foley & Headroom (`earshot` + `Clipwing`):**
   - `build_sfx.py` (`21` cues incl. `whoosh_sub`, `riser_stutter`, `impact_gated`, Karplus-Strong `pluck`) + `moment_finder.py --fine` (chroma+luma cut detection).
   - **Levels:** `-14 LUFS` integrated, encoded AAC True Peak **`<= -1.0 dBFS`** (`probe_mp4.sh` fails above `-0.2 dBFS`), voice **at least `+12 dB`** above music/ambience on every spoken word.

---

## Phase 5 — Laptop-Safe Compute Budget (`i7-11800H · GTX 1650 4 GB VRAM · 16 GB RAM`)

**Never push the laptop into CUDA OOM or thermal throttling:**

1. **One Heavy Engine at a Time:** Never run headless Blender rendering, Playwright Chromium `1080p` chunks, and heavy FFmpeg x264 encoding concurrently.
2. **Blender 5.2+ Optimization Rules (adapted from `keep-warm` + `GEMINI.md`):**
   - **Use EEVEE (`16–32` samples) by default** (~1.8s/frame @ `1080p`). Reserve Cycles strictly for single hero stills with denoising.
   - **Closed-form haze/glow instead of sampled volumetrics:** Compute distance fog & glow mathematically inside shaders/compositor Fog Glow (`~13s/frame` volumetric cost -> `<1s`).
   - **Kill accidental light emitters:** Turn off emission light-sampling on haze/mist/background cards (nearly halved Cycles frame time in `keep-warm`).
   - **Adaptive geometry detail:** Tessellate ground/oceans densely *only* inside the camera frustum (`<= 50K` faces/object, textures `<= 2048px`).
   - **Always launch via NVIDIA offload & clean up:**
     ```bash
     __NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia flatpak run org.blender.Blender -b ...
     pgrep blender  # confirm zero orphaned processes after completion
     ```
   - **Render resumable PNG sequences**, never blind straight-to-MP4 for multi-minute shots.
3. **Playwright / HTML / Three.js Budget:**
   - `--workers 3` max on 16 GB RAM (`render_seek.py`), **Proof stills** -> **`--workprint` (`640x360 @ 12fps`)** -> **`--draft` (`960x540 @ 30fps`)** -> **`1080p` master** (`--shutter-subframes 2–4` when motion needs blur; note `--crf 21–23` keeps grainy procedural GLSL masters `~30–60 MB` instead of `180+ MB` at `crf 17`).
4. **FFmpeg Thermal Cap:** Always pass `-threads 8` to `-threads 10` (leaves headroom for OS/desktop).
5. **Cloud / High-VRAM & Mobile Offload Boundary:** Models requiring `>= 6–24+ GB VRAM` (`TRELLIS`, `Hunyuan3D-2`, `PartPacker`, `UniRig`, `Puppeteer`, `HY-Motion-1.0`, `HunyuanWorld-1.0`, `Pixal3D`, `LTX-2.5`, `Wan2.2`) are **strictly cloud tier** (`Kaggle 30h/wk GPU / 20h/wk TPU` + `Colab T4`; see `references/huggingface-models.md`). For **Android/Termux zero-GPU builds**, follow [`references/android-termux-lite.md`](references/android-termux-lite.md) (`Piper` ONNX + Canvas 2D + `cpp-3d-styles` `g++ -O2`). Never force heavy diffusion models onto a `4 GB` laptop GPU.
6. **5-Minute Chunking & Interactive Pre-Render Review (`v6.0`):** Never render an entire 8–48 min video blind — build `≤ 300s` `timeline_5min.json` chunks and verify inside [`templates/review_5min_template.html`](templates/review_5min_template.html) ([`references/five-min-template-and-v6-fusion.md`](references/five-min-template-and-v6-fusion.md)) before final MP4 render.

---

## Phase 6 — Build, Anti-PPT / Anti-Slop QC & Multi-Format Delivery

1. **Pre-render gates:** `bpy_52_lint.py` (Blender), `timeline.py` `assert` invariants (`krisuuu2`), **`check_bones.cpp`** (`1%` rigid-bone drift audit from `cpp-3d-styles`), geometry clearance check (`keep-warm` rule: zero clipping/foot-slide), `render_seek.py --layout-check` (collision + subtitle clear band `y=930..1045` + `readcheck` reading duration), mechanical Anti-PPT check (`grep -c 'class="scene"\|<section' index.html` — never ship `>= 3` faded slide sections!).
2. **Post-render gates:** `ROUNDS.md` (`≥ 3` harsh critique rounds + **fast-motion burst sheet** around peak moves, `material-styles-and-realism.md`), `flash_check.py`, `motion_audit.py`, `slop_lint.py --precut`, `probe_mp4.sh` (resolution, fps, `bt709`, `tv`, `yuv420p`, `-xerror` decode, AAC True Peak), plus **direct visual inspection via `read_file`** of Frame 0, final frame, contact sheet, and both sides of every cut (*Look, Name, Change*).
3. **Honest Delivery Note:** Report exact checked metrics, rendered contact sheet, editable sources, and anything you could not inspect directly (e.g., ears-only audio feel).
4. **Optional Repurposing:** Cut vertical `9:16` Shorts/Reels (`1080x1920`, `claude-shorts` pattern + `reel-export` safe zones) or interactive web scroll films (`scrolltide/ai-studio-skill`).

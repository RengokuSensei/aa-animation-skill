---
name: aa-animation-2d
description: 2D animation, painterly media, anatomy isometric/WebGL cutaways, folk art/oil-paint code styles, and editorial diagram modules for aa-animation-skill v6.3.
---

# 2D Animation & Diagram Production Guide

Pick the exact 2D tool that fits the visual metaphor — never render sterile boxes or hand-drawn gradients when painterly media or sharp engineering schematics clarify the story better.

## 1. Engine Matrix

| Visual Style | Module / Tool | Key Rule |
|---|---|---|
| **Painterly watercolor washes, charcoal, pastel, hatched editorial illustrations** | `lib/vendor/brush.js` (`p5.brush v3.3.2` Standalone) + `2d/p5_brush_bridge.js` | **Zero p5.js required.** Create once per draw, call `brush.seed(k)` deterministically for `window.seek(t)`, clear (`brush.clear()`) and always flush with `brush.render()`! |
| **Hand-drawn whiteboard ink, woodcut hatch & sequential pen reveals** | `lib/motion_engine/doodle_rig.js` + `StageCore.animateOnTwos(t, 12)` | Animate character/stroke cel boil at **12 fps (on-twos)** while moving camera smoothly at **30/60 fps** (`lemo-opuscar` craft rule). Freeze hatch vertices on creation. |
| **Flagship 2D side-view human characters (physics, lip-sync, handovers)** | `CharAI` (`/home/aditya/studio_repos/aa_animation_sources/CharAI/dist/char.js`, `<char-stage>`, `.char` scripts) | Apache-2.0 zero-dependency human engine with scarf/hair physics, moods, hugs & prop handovers — **preferred over flat boxy `CharRig` vests for flagship 2D shots**. *(Reference playbooks: `deenukhan/animation-styles`, `deenukhan/stick-figure-shorts`.)* |
| **Lightweight 2D storyboard / quick diagram cast** | `lib/motion_engine/character/{ik,parts,presets,motions,index}.js` | 11 presets (`fraunhofer`–`narrator`), OpenIK `softenReach`, `onTwos(t, 12)` cel boil, lip-sync & blinks. **Use for quick storyboards or simple inset diagrams only** — use `human_actor_3d.js` (3D) or `CharAI` (2D) for hero scenes! |
| **Step-linked paper / editorial diagram callouts & optical wipes** | `shutter` (`36` templates) & `dynamic-article` (`/home/aditya/studio_repos/aa_animation_sources/`) | Sync spoken/written claims straight to SVG nodes (`dynamic-article`); 6-blade iris & Z-depth wipes (`shutter`). |
| **2D cel-shaded scientists, expressions, props & chalkboards** | `lib/motion_engine/cartoon_rig.js` + `StageCore` | Drive blinking/speech bounce via `StageCore.mulberry32` and rhythmic cues via `beatPunch`. |
| **Isometric engineering apparatus, pipelines & circuit signals** | `lib/motion_engine/diagram_kit.js` + [`anatomy-isometric-machines.md`](../references/anatomy-isometric-machines.md) | 4-tone cel shading, signal pulse particles (`drawSignalEdge`), `wheresryan22/anatomy` `kit/{lathe,tube,audit}.mjs` (`line ends: 0`, sandwiched WebGL cutaways!) |
| **Material-native Folk Art & Living Oil Paint (`v6.3`)** | [`material-styles-and-realism.md`](../references/material-styles-and-realism.md) (`krisuuu2` MIT) | Single loaded brush function (`kit/scenes/folk_art`) & object-anchored height-mapped WebGL2 strokes (`kit/scenes/oil_paint`, zero boil!) |
| **Exploded mechanical/software stacks (SVG)** | 2:1 dimetric SVG (`x - y, (x + y)/2 - z`) | `4/10` visual density (`<=9` nodes), max `1-2` accent parts, **zero shadows**, horizontal non-crossing leaders (`diagram-design` rules). |
| **Vector derivations, equations & symbolic proofs** | `Manim` / `StageCore.drawPolylineProgress` + `lib/vendor/katex.min.js` | Composite clean alpha plates over V1/V2 backgrounds using Screen/Normal blend. |
| **2D articulated vector skeletons, ragdolls & XPBD cloth** | `bonedry` (`assembly_2d()`, `load_svg()`, `ik_track`, `cloth_sim`) | Export clean `.anim.svg`, `.spine.json`, or transparent PNG sprite strips into `StageCore`. |
| **Vertical `1080x1920` Code-Drawn Cartoon Reels + Timed Kokoro TTS** | [`2d/toon_reel_bridge.md`](toon_reel_bridge.md) -> `~/work/video-system` | Python -> SVG (`rsvg-convert`) -> OpenCV thin-lens depth/whip stage + `toon-story`/`toon-film` workflows (`STUDIO-BIBLE.md`, `StageCore.thinLensParallax`). |
| **Hand-Painted p5.js Cartoons & Code Illustration** | `JohnHeibel/ClaudeAnimationBase` · `cloveric/claude-drawing-skill` | Author articulated cel characters & procedural paintings in code (zero image model needed). |
| **Vox Paper-Collage & Tactile Cutaway Explainers** | `Alisa0808/vox-director` · `CK42BB/vox-explainer-skill` · `Aaryan1524/Visualize` | Theme bake-offs, layered torn-paper cutouts, guided step-through interactive diagrams (`4/10` density ceiling). |
| **Programmatic React Video & Reel Presets** | `remotion-dev/skills` · `artemnovitckii/claude-animation-skills` · `bangtutorial/bang-motion` | React-driven composition & captions (`claude-shorts`), 16 stylized vertical reel templates, Anti-PPT kinetic motion (`<= 2` text levels). |
| **Live Parameter Tuning During Lookdev** | `cocopon/tweakpane` | Temporary `?debug=1` slider panel to dial springs, palette, and stroke weight before locking `window.seek(t)`. |

## 2. Paint Order & Readability Floor

- Titles `>= 56px`, labels `>= 32px` (mobile phone readable).
- Register every on-screen text block with `StageCore.claimText(ctx, id, fullText, x, y, w, h)` so `render_seek.py --layout-check` verifies both **zero collisions** and **`readcheck` minimum screen hold** (`max(1.5s, cjk/4.5 + latin/15 + 1.5s)`).
- Pair `StageCore.LOOKS` (`wall`, `paper`, `slate`, `charcoal`, `studio`, `blueprint`, `night`) consistently across `p5.brush`, `DiagramKit`, and typography.
- **Cross-Module Links:** Story beats from [`../story/SKILL.md`](../story/SKILL.md) · 3D/cutaway companions in [`../3d/SKILL.md`](../3d/SKILL.md) · Look recipes in [`style-recipes.md`](../references/style-recipes.md) & [`motion-grammar.md`](../references/motion-grammar.md) · Android/Termux lean profile in [`../references/android-termux-lite.md`](../references/android-termux-lite.md) · Verify in [`../qc/SKILL.md`](../qc/SKILL.md).

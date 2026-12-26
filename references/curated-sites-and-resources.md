# Curated Animation Sites, Interactive Labs & Reference Galleries (`v5.7`)

Verified live URLs extracted directly from the audited repositories (`README.md` / GitHub `homepage` fields, 2026-12-24). Open these directly for look-dev inspiration, motion references, style comparisons, and interactive prototyping before building a new film.

---

## 1. Interactive Code-Animation Labs & Live Galleries

| Site | Source Repo | Why Bookmark It |
|---|---|---|
| [shutter-motion.github.io/shutter](https://shutter-motion.github.io/shutter/) | `shutter-motion/shutter` (MIT) | Live gallery of **36 pure-code CSS3D/SVG motion templates** + 6 decoupled themes (blade wipes, 6-blade iris shutter, Z-depth peel, causal topology, radar). |
| [grokbot.yin.wiki](https://grokbot.yin.wiki/) | `ArvinYin1/grokbot-animation-anatomy` (MIT) | Zero-dep procedural SVG avatar engine explainer: **192-ray radial morph**, **120 Hz Euler springs**, **Rodrigues sphere eyes**, **53 live states**. |
| [grokbot.yin.wiki/editor.html](https://grokbot.yin.wiki/editor.html) | `ArvinYin1/grokbot-animation-anatomy` (MIT) | Live browser keyframe/clip editor with draggable diamonds, per-keyframe Bézier curves, state-machine setup, and JSON export. |
| [matinsizen.github.io/ai-3d-animator-skill](https://matinsizen.github.io/ai-3d-animator-skill/) | `matinsizen/ai-3d-animator-skill` (MIT) | Interactive **Three.js + Blender** gallery of 5 rigged procedural models ([human](https://matinsizen.github.io/ai-3d-animator-skill/demos/human/), [cat](https://matinsizen.github.io/ai-3d-animator-skill/demos/cat/), [jet](https://matinsizen.github.io/ai-3d-animator-skill/demos/jet/), [robot](https://matinsizen.github.io/ai-3d-animator-skill/demos/robot/), [car](https://matinsizen.github.io/ai-3d-animator-skill/demos/car/)). |
| [matinsizen.github.io/ai-3d-animator-skill/style-lab](https://matinsizen.github.io/ai-3d-animator-skill/style-lab/) | `matinsizen/ai-3d-animator-skill` (MIT) | Same character rendered live across **14 art styles** (Puffy, Claymation, Low-poly, Voxel, Iso, Neon, Cel, Glass, PBR, Cartoon, PS1, Steampunk, Dark Fantasy, Minimal). |
| [seveneves.ai/riso](https://seveneves.ai/riso/) | `sevenevesai/riso-windowseat` (MIT) | Single-HTML procedural risograph films (**Window Seat**, **Roost**, **Held**, **Nonpareil**, **Eclosion**, **Passenger**, **Lumen**, **Emergence**) with procedural Web Audio. |
| [illodev.github.io/drawn-by-code](https://illodev.github.io/drawn-by-code/) | `illodev/drawn-by-code` (`2.8 GB` repo — browse online!) | Open JS animation lab with 25+ styles & interactive scene explorers (**SOMA** beating heart `#lab/soma/heart`, **Angio** retina `#lab/angio/retina`, engraving, blueprint, clay3d, micrograph). |
| [maxliebscher.github.io/animaJS](https://maxliebscher.github.io/animaJS/) | `maxliebscher/animaJS` (`215 MB` repo, MIT) | **151 procedurally animated animals** (birds, insects, mammals, amphibians) for Three.js, WebGPU & WebGL 2 — wildlife motion lab. |
| [chanlyccc.github.io/VibeFilming](https://chanlyccc.github.io/VibeFilming/) | `chanlyccc/VibeFilming` (`147 MB` repo, MIT) | Beat-synced AI music video director showcase routing Seedance, Blender, Three.js, WebGL & FFmpeg ([direction sample](https://chanlyccc.github.io/VibeFilming/stay/project/direction.html)). |
| [blixvip.github.io/html-anime](https://blixvip.github.io/html-anime/) | `blixvip/html-anime` (MIT) | Shot-sheet → HTML anime film showcase (no video diffusion model). |
| [kail.li/en](https://kail.li/en) | `remi-kailli/blender-procedural-animation-skill` | Creator site for the multi-agent Blender procedural 3D film skill (golden poses, hands, contacts, 12 principles). |
| [maning789link.top/lab](https://maning789link.top/lab/) | `maning636/motion-prompts` | Interactive lab & [station](https://maning789link.top/station.html) showcasing 600+ free motion prompts and runnable templates. |
| [riponcm.github.io/CharAI](https://riponcm.github.io/CharAI/) | `riponcm/CharAI` (Apache-2.0) | Zero-dep 2D human character animation engine + [live playground](https://riponcm.github.io/CharAI/playground/) (hair/scarf physics, lip sync, hugs, moods). |
| [pixiv/three-vrm](https://github.com/pixiv/three-vrm) | Community standard | Load VRM humanoid 3D avatars with spring bones, expressions & Mixamo retargeting in Three.js. |
| [skills.wheresryan.sh/anatomy](https://skills.wheresryan.sh/anatomy) | `wheresryan22/anatomy` (`★33.1k`, MIT, local!) | **52 interactive isometric machine figures** + `anatomy-figures` npm (5 themes) + sandwiched WebGL shaders + `kit/audit.mjs` zero-defect checks ([playbook](anatomy-isometric-machines.md)). |
| [mehulcode12/vid2anim](https://github.com/mehulcode12/vid2anim) | Open-source pipeline | Video motion capture → universal retargeting onto Mixamo / VRM / custom Three.js rigs. |

---

## 2. Foundational Engines, Tools & Referenced Open-Source Repos

| Site / Repo | Role |
|---|---|
| [p5js.org](https://p5js.org) · [acamposuribe/p5.brush](https://github.com/acamposuribe/p5.brush) | Standalone painterly canvas/brush engine (vendored in `lib/vendor/brush*.js`). |
| [blender.org](https://www.blender.org/) | Blender 5.2+ headless 3D/EEVEE `AgX` engine (`lib/blender5/` + `openik_rig.py`). |
| [Tunai-0511/meme67-art-history](https://github.com/Tunai-0511/meme67-art-history) | Shared-rig, per-panel deterministic rendering method credited by `The-Pelican-Test`. |
| [jeremy-prt/bloub](https://github.com/jeremy-prt/bloub) | Independent procedural SVG character recreation referenced by `grokbot-animation-anatomy`. |
| [DanielSWolf/rhubarb-lip-sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Automated 2D phoneme mouth-shape lip-sync tool referenced by `blender-procedural-animation-skill`. |
| [vibe-motion/threejs-boids](https://github.com/vibe-motion/threejs-boids) | Three.js flocking/boids motion reference cited by `nolangz/skills`. |
| [illodev/postbay](https://github.com/illodev/postbay) / [postbay.app](https://postbay.app) | Companion media showcase referenced by `drawn-by-code`. |
| [svganimate.ai](https://svganimate.ai) | Reference SVG animation platform listed in `ai-video-gen`. |

---

## 3. Core Studio Scientific & Free Asset Tiers (Quick Lookup)

- **Tier 1 Scientific Imagery (PDM / CC-BY 4.0):** NASA SVS (`https://svs.gsfc.nasa.gov`), NASA Images (`https://images.nasa.gov`), ESA/Webb (`https://esawebb.org/images/`), ESO (`https://www.eso.org/public/images/`), Wikimedia Commons (`https://commons.wikimedia.org`), ISRO (`https://www.isro.gov.in`).
- **Tier 2 3D / Audio / Textures (CC0 / CC-BY):** Polyhaven (`https://polyhaven.com`), Openverse (wired via `sourcing/openverse_fetch.py`), BlenderKit.
- **Note on Heavy Repos (Skipped From Full Local Clone to Protect Disk):** `illodev/drawn-by-code` (`2.8 GB`), `maxliebscher/animaJS` (`215 MB`), `chanlyccc/VibeFilming` (`147 MB`), `remi-kailli/blender-procedural-animation-skill` (`57 MB`), `sevenevesai/riso-windowseat` (`52 MB`), `blixvip/html-anime` (`37 MB`), `nolangz/skills` (`58 MB`) — browse live demos above or fetch individual code files on demand.
- **Proprietary / Non-Redistributable External Companions (Link-Only — Zero Code Copied Into This Repo):**
  - **[`codesiddhant/3d-animator-lite`](https://github.com/codesiddhant/3d-animator-lite)** ([live demos](https://codesiddhant.github.io/3d-animator-lite/)) — Copyright © 2026 Siddhant Gour (free to run locally for personal/client films; **forbidden to copy, rewrite, merge, or redistribute skill files**). Install/run standalone on your own machine only when you want quick looping Three.js `r185` weather/ocean/night scenes; for shareable MIT-licensed accumulation code, keep using `lib/three_kits/accum_post.js`.
  - **[`codesiddhant/animated-3d-character-maker`](https://github.com/codesiddhant/animated-3d-character-maker)** — Referenced from the README above for local picture-to-rigged-3D characters (inspect its license individually before adopting!).

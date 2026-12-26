# Anatomy — Isometric Physical Machines & Sandwiched WebGL Shaders (`wheresryan22/anatomy`)

Audited `2026-12-26` from the creator's Notion guide (*Make Crazy 3D Scenes for Your Website with Claude*) AND verified against our **local clone** at `/home/aditya/studio_repos/aa_animation_sources/anatomy` (`★33,145`, MIT, pushed `2026-10-18`, Node `>= 20.10`).

- **Live Gallery (52 figures):** https://skills.wheresryan.sh/anatomy
- **GitHub Repo:** https://github.com/wheresryan22/anatomy
- **React Package (5 themes: `dark`, `light`, `paper`, `blueprint`, `sepia`):** `npm install anatomy-figures`
- **Antigravity Skill Install (optional global):** `npx skills add wheresryan22/anatomy -g -a antigravity`

## 1. Core Creative Rule — "The Object Is the Explanation"
Never draw floating boxes, generic arrows, or bare labelled slabs. **Invent a real, well-made physical instrument/machine whose working *IS* the physics concept** (e.g., *cache key → pin-tumbler lock*, *shared GPU → gantry plotter*, *separable blur → bed-of-nails vs two combs*, *planetary dynamo / superionic lattice → cutaway instrument bench with moving fluid!*).

## 2. Three Composable Prompt Modifiers
| Modifier | What It Adds | Studio Use Case |
|---|---|---|
| `interactive` | Pointer/keyboard drag, click, throttle, live readout | Web lesson companion (`aa-web-skill`) & interactive review rigs |
| `WebGL` | Real world-space shaders (**fire, exhaust, plasma, water, caustics, glow**) sandwiched *between* back & front isometric SVG layers | **Gold for Ep 03 "Inside the Planet" cutaways!** (e.g., `raptor-engine` plume / `ripple-tank` wave caustics!) |
| `3D` | True rotating 3D parts (`turning-dial` mode, metal materials, hinges, free bodies) | Use sparingly — slow build times (hours for dense rigs!) |

Also apply **consistency & finish modifiers**:
- **Bento / multi-figure sets:** *"same theme and size, one idea per figure"*.
- **Post-generation branding:** *"use my site's colours"* — adapt tokens without rebuilding geometry.

## 3. Exact Local Kit & Quality Gates (Before Accepting Any Figure)
- **Geometry:** `kit/iso-kit.{ts,mjs}`, `kit/lathe.mjs` (smooth rounded bells/flanges/valves/spheres/saddles + `rodOut`), `kit/tube.mjs` (routed pipes & cables with clamps/collars).
- **Zero-Defect Audits:**
  - `node build.mjs --audit` (`kit/audit.mjs`) → **must pass `0` faults** (clearances at rest/apart/mid-flight, terminals, loose ends, folds, stand-in shapes, wobble, depth order).
  - `node scripts/lines.mjs page.html --out shots/lines.png` → **`line ends: 0`** (every seam/rib/tick terminates on an edge/dot/stroke!).
  - **`4×` close-ups** of every junction in **both** dark & `--light` themes, plus `["slow", 0.05]` contact sheets across shader transitions.
- **Sizing Rule:** **Figure** (`40–80` parts, `<=1h`), **Hero** (`80–150` parts, `2–4h`, e.g. `raptor-engine`), **Epic** (`>150` parts, `6h+` — always propose a Hero scope first!).

## 4. Direct Documentary Reuse (`EP03` & Beyond)
- **Device #2 ("Inside the Planet" Cutaways):** Study `examples/raptor-engine/` & `examples/ripple-tank/` for sandwiching custom GLSL plasma/superionic-proton/metallic-H shaders cleanly between crisp vector cutaway shells with live instrument readouts!
- **End-Card / Companion Interactive:** Export standalone HTML/SVG or React `<Figure theme="dark" />` plates straight into an interactive web companion for learners.

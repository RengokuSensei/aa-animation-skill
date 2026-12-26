# Material-Native Code Styles & Procedural 3D Realism (`krisuuu2` · MIT · `aa-animation-skill` v6.3)

> **Sources audited locally (MIT License, `3.2 MB` combined):**
> - `/home/aditya/studio_repos/aa_animation_sources/realistic-3d-prompt` (`1.4 MB`, MIT) — **10-Step Zero-Asset Three.js Realism Checklist**
> - `/home/aditya/studio_repos/aa_animation_sources/code-animation-skill` (`1.8 MB`, MIT) — **10 Material-Native Code Styles**, `accum.js` *(ported offline as [`../lib/three_kits/accum_post.js`](../lib/three_kits/accum_post.js))*, 4 runnable films (`woodblock`, `light_painting`, `folk_art`, `oil_paint`), and **Blender 5.2 Cycles presets + 7 verified traps**!

---

## 1. The 10-Step Procedural Three.js World Checklist (`realistic-3d-prompt`)

Use this exact build order for **planetary landscapes** (Mars cliffs / Olympus Mons, Venus volcanic valleys, Titan methane lakes, Earth coasts) with **zero downloaded textures or HDRIs** — stop after every 2–3 steps, inspect a screenshot, fix what looks fake, then proceed:

1. **Displacement:** Dense mesh (`≥ 500×500`, denser near camera) with **ridged noise** for sharp peaks/gullies + soft fBm for hills. Build vertical **cliffs as separate meshes** (heightmaps cannot make vertical walls!).
2. **Procedural Slope/Height Shader:** Mix rock, dust/moss, regolith, ice/snow by **height AND surface steepness** (flat high = snow/frost, steep = bare rock, wet low = dark stones), `≥ 3` noise octaves + matching bump.
3. **Alpha-Cut Organic Cards:** Paint detailed branched textures on offscreen Canvas and stack ~`25` tapering rings — **never bare cones or spheres**.
4. **`InstancedMesh` Scatter (`10,000+`):** `3–4` variants, per-instance yaw/scale/tint. When optimizing for `GTX 1650 4 GB` / `30 fps`, **reduce far instances — never thin the foreground!**
5. **Soft Shadows + Cool Fill:** One hero key sun with `4096` soft shadow map (`PCFShadowMap`). Shade must read **cool blue/ambient**, never pure black `#000000`.
6. **Backlit Subsurface Scattering:** Add warm yellower rim light when the sun sits behind thin media (leaves, dust plumes, translucent methane ice, ring edges).
7. **Planar Fresnel Reflection:** Mirror the actual scene at the fluid plane (water / Titan methane lake / lava pool): higher reflection at grazing angles, dark bed straight down.
8. **Animated Multi-Octave Normals:** `2–3` drifting noise layers bending the reflection (stronger near impact/turbulence/shoreline!).
9. **Localized Golden-Hour / Horizon Mist:** Thin mist clinging low over basins/lakes + warm-cool aerial shift turning far ridges paler and bluer. **Keep foreground dark & crisp — never whitewash the whole frame!**
10. **Selective Emissive Bloom + ACES:** Bloom **only** true bright emitters (lamps, vents, lava cracks, stars, beacons), tight radius, ACES tone mapping, sRGB output, one sky gradient that *also lights the scene*.

---

## 2. Ten Material-Native Code Styles (`code-animation-skill`)

Read the source film in `/home/aditya/studio_repos/aa_animation_sources/code-animation-skill/kit/scenes/` **for technique only** — always build our own hero, layout, and story!

| # | Style | Engine | Studio Fit & Core Technique |
|---|---|---|---|
| **1** | **Clockwork Macro** | Blender 5.2 | Metals (rhodium, rose gold, heat-blued screws, IOR `1.76` ruby), circular brushing, softboxes *opposite* camera — **instruments, `JWST`, `Cassini`, astrolabes!** |
| **2** | **Living Woodblock** (`kit/scenes/woodblock`) | Three.js + `accum_post.js` (`mode: 0`) | 3D shapes into **ink + ID + depth buffers** → carved outlines between IDs + paper fibers + subtle plate shift! **Direct match for Gate-1 B&W Chiaroscuro Ink + 1 Accent!** |
| **3** | **Claymation** | Blender 5.2 | Matte waxy clay (`roughness .52`, `SSS .2`), SDF smooth-union mesh rebuilt per pose on twos (natural boil, no motion blur!) |
| **4** | **Light Painting** (`kit/scenes/light_painting`) | Three.js + linear light | **Single primitive = soft linear-light line segment** + **hidden depth pass** (far side occluded!) + energy rule (*longer/faster = thinner, never whiteout!*). **GOD-TIER for magnetic fields, Parker spirals, solar flux, superionic protons!** |
| **5** | **Tiny World** | Blender 5.2 | Cut earth diorama block + **spatial-front shader sweep** (*every material asks "has the front passed me?"*). **Seasons, ice ages, terraform/climate timeline!** |
| **6** | **Pop-Up Book** | Blender 5.2 | Thick fiber paper (`roughness .82`), real **fold hinges** driven by one book angle + spring lag — **historical science timelines & paper explainers!** |
| **7** | **Blown Glass** | Blender 5.2 | Closed solids, Beer–Lambert tint `tint^(dist/ref)`, `26` bounces, **Khronos PBR Neutral** (*AgX greys out saturated glass!*), tinted shadow rays instead of noisy caustics — **prisms, Fraunhofer optics, lenses!** |
| **8** | **Folk Art** (`kit/scenes/folk_art`) | Canvas 2D | **One loaded brush function** + pigment-edge paper shader + quiet dark backdrop behind hero — **poetic chapter openers!** |
| **9** | **Living Oil Paint** (`kit/scenes/oil_paint`) | WebGL2 | Ribbon strokes carrying **colour + paint height** lit from one side, **anchored to object flow/muscles** (zero boiling!), `2×` supersample! |
| **10** | **Knitted World** | Blender 5.2 | Grid-indexed twisted-ply stitch curves + sheen `.35` + backlit fuzz — playful shorts & metaphor reels! |

### Designing an 11th Original Style (5 Questions First)
1. What **real physical craft** is it? 2. What **human imperfections** belong in it? 3. What is the **one primitive** repeated thousands of times? 4. How does that material **move by itself**? 5. What **wrong expectation** turns the story?

---

## 3. Blender 5.2 Cycles Presets & 7 Verified Traps

| Setting | Clay | Watch / Metal | Tiny World | Pop-Up | Glass | Wool |
|---|---:|---:|---:|---:|---:|---:|
| Max bounces | `8` | `8` | `8` | `8` | **`26`** | `4` |
| Transmission bounces | `4` | `6` | `6` | `6` | **`26`** | `2` |
| Motion blur shutter | off | on | off | `.45` | `.42` | `.5` |
| View transform | `AgX` | `AgX` | `AgX` | `AgX` | **`Khronos PBR Neutral`** | `AgX` |
| Look | `Medium High Contrast` | `Medium High Contrast` | `Punchy` | `Medium High Contrast` | `None` | `Medium High Contrast` |

**7 Real Blender 5.2 Gotchas (Never Forget):**
1. **GPU is a user preference, NOT saved in `.blend`** — always set `OPTIX → CUDA → HIP → METAL → ONEAPI` inside `render.py`!
2. **Parenting to an Empty does NOT hide children in render** — key `hide_render` on every object!
3. **Blender 5.x compositor** lives at `scene.compositing_node_group` (not legacy `node_tree`).
4. **`matrix_world` stays stale** after setting `.location` until calling `bpy.context.view_layer.update()`.
5. **Cycles reserves attribute name `heat`** — always pick another name (e.g., `temp_norm`)!
6. **Flat glossy softbox flash:** a single frame mirroring a softbox flashes white — render low-q pass over *all* frames to catch it and give glossy parts weaker dedicated lights (never delete frames!).
7. **Always assert invariants in `timeline.py`:** `assert` event order, clearances, and `≥ 60 px` frame margins *before* launching any render!

---

## 4. `accum_post.js` vs `three_post.js` (When to Use Which)

- **`3d/three_post.js`** (`createPostPipeline`, single-pass fast): **Default for `5–10 min` documentary chunks** (`~10–15 fps` @ `1080p` on `GTX 1650`). Physical CoC bokeh DoF, dual-pass bloom, ACES Filmic.
- **`lib/three_kits/accum_post.js`** (`makeAccum`, multi-pass `N=8..32` linear 32-bit float): **Use for hero shots (`3–15s`), titles, and flat-print woodblock looks (`mode: 0`)** needing genuine Halton AA, lens-aperture DoF, true shutter motion blur, and jittered soft shadows! *(Pass `samples: 0` on headless Chromium EGL.)*

---

## 5. Multi-Round Harsh Critique & Motion Burst Loop (`qc/SKILL.md` Companion)

- Do **at least `3` real screenshot critique rounds** saved in `ROUNDS.md` — write the **3 weakest things** harshly each round; if a part is weak twice, **rebuild its construction** instead of tweaking numbers!
- **Fast-Motion Burst Sheet:** Contact sheets hide pops! Always render **every single frame around the fastest move** (e.g. `1.2–1.7s`) plus every 3rd frame of the rest — watch for single-frame white flashes, clipping, and jumps before final encode.
- **Keep the 5-Beat Short Story Arc** (`0–0.5s` moving poster → `0.5–3.0s` main turn → `3.0–3.5s` breath → **`3.5–4.6s` second beat!** → `4.6–5.0s` best-frame living hold).

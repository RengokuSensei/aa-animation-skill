# Engineering Lessons Learned — `v5.4` Cosmic Lifecycle Kit & B&W Chiaroscuro Pipeline

Captured directly from building and verifying [`cosmic_lifecycle_mono_cyan_1080p24.mp4`](../README.md#showcase-trailer-v54--bw-ink--cyan-threejs) (`72.0s`, `1920×1080`, `24 fps`, `BT.709`, `-14.5 LUFS`, `TP=-1.7 dBFS`, `0.0%` still ratio).

---

## 1. Real-Stack Reuse Beats Monolithic Single-File Shaders
- Replacing one bare `520`-line fragment shader + `ctx.fillRect` boxes with **`lib/vendor/three.module.min.js` + `3d/three_post.js` (CoC bokeh DoF + dual-pass bloom + ACES)** + **`lib/motion_engine/stage_core.js`** + **bundled OFL variable fonts** (`Space Grotesk`, `Cormorant Garamond`, `JetBrains Mono`) immediately elevated depth, typography, lighting, and reusability.
- **`samples: 0`** on `WebGLRenderTarget` with `DepthTexture` avoids multisampled depth incompatibilities under headless Chromium/ANGLE NVIDIA EGL while preserving full bokeh/bloom postprocessing.

## 2. True B&W Chiaroscuro Ink + 1 Accent Color (Measured Against 52 Reference Plates)
Measured across 52 reference illustrations:
- **Chromatic pixel share:** `mean 3.26%`, `p75 = 3.02%` (target band: **`1–5%`** spot color).
- **Value structure:** `median 49.7%` deep black (`luma < 15%`), `median 12.2%` stark bone-white (`luma > 75%`).
- **Four rules that made `mono_cyan` / `mono_crimson` / `mono_amber` match the reference plates:**
  1. **Zero sepia/tinted washes:** Keep nebula clouds, star bodies, dust disks, debris, and `PointLight` color strictly **neutral** (`#040405` ink-black + charcoal + `#f0ebe0` bone parchment).
  2. **Procedural 45° woodcut cross-hatching (`inkHatch`)** inside the star, nebula, shock, and accretion-disk fragment shaders breaks flat digital gradients into crisp graphic-novel shading.
  3. **Reserve the single accent strictly for the focal peak:** bipolar jets, magnetic loops, shock cracks, relativistic inner ISCO lip, and the `Fe-56` core.
  4. **Unlit `MeshBasicMaterial` for pure accent emissives:** High-intensity `MeshStandardMaterial` emissives clip under ACES Filmic toward magenta/pink (`Fe-56` core bug fixed to pure cyan/crimson!).

## 3. Three.js Geometry & Camera Bugs Caught Visually (Not by Exit Code `0`)
- **Solid torus rings look like plastic hoops:** Replaced flat torus shockwaves and lensed donut arches with **displaced Rayleigh-Taylor filament shells** (`SHOCK_SHELL_VS/FS`), a **radial-glow proto-remnant core**, and a **camera-aligned lensed halo billboard** (`LENSED_HALO_FS`).
- **Low-poly rocks near the lens look like bright golf balls:** Replaced oversized bright icosahedrons with **`15,000` dual-population GPU particles** (large soft gas puffs + crisp bright sparks) plus sightline-cleared dark elongated shards.
- **Cutaway sphere seam math:** Three.js `SphereGeometry` places `phi` at `(-cos(phi), y, sin(phi))`; `RingGeometry` caps in `XY` require **`rotation.y = Math.PI + phi`** to seal seamlessly along the cutaway meridians.
- **Workprint caught a catastrophic interior-star flash (`max_luma=228.7`):** Free-orbiting camera math swept behind/inside the red supergiant during the cutaway exit! Switching to an explicit **front-hemisphere keyframed camera arc** and hiding `starGroup` cleanly once `tt >= 42.65s` dropped `max_luma` from **`228.7` → `49.3`** and eliminated every unintended flash.
- **Always inspect decoded MP4 frames** — `motion_audit.py` returned `PASS` even when `max_luma` hit `228.7`!

## 4. Audio Mastering (`True Peak <= -1.0 dBFS` After AAC Encoding)
- A bare `loudnorm=I=-14.0:TP=-1.2,alimiter=limit=0.87` produced **`-0.1 dBFS` to `-0.2 dBFS`** encoded AAC True Peak because `alimiter` auto-levels by default (`level=true`) and lossy AAC introduces inter-sample peaks!
- **Reliable fix:**
  ```text
  loudnorm=I=-14.2:TP=-1.6:LRA=11.0,aresample=192000,alimiter=limit=0.82:level=false:attack=3:release=50,aresample=48000
  ```
  Verified output: **`I = -14.5 LUFS`**, **`True Peak = -1.7 dBFS`**, **`VO margin = +19.2 dB`** during speech.

## 5. Gate-1 & Tooling Discipline
- **Gate 1 has zero exceptions:** Ask **Normal Full-Color vs. B&W Chiaroscuro Ink + 1 Accent Color** (and which accent hue) *before* rendering even a preview sheet or kit smoke-test gallery.
- **`scripts/gpu_vram_guard.py`** accepts `threejs`, `webgl2_depthshot`, `blender`, `canvas2d` (old `--engine playwright_webgl` doc typo fixed).
- **`scripts/contact_sheet.sh`** previously defaulted to `fps=1` `tile=5x4`, capturing only the first 20s (or 3.3s if passed `6`). Upgraded to auto-select `N` evenly spaced frames spanning **100%** of any video's duration (`contact_sheet.sh video.mp4 out.png 4x3`).

## 6. Known Open Polish Items (Target: `v5.5`)
- Smooth crossfade across `t = 42.6s` (currently 1 dim transition frame when red supergiant swaps to cutaway shell mesh).
- Sort right-column onion-shell leader labels radially (`H → He → C → Ne → O → Si → Fe-56`) instead of screen-Y projection order (`O, Si, Ne, C, Fe-56, He, H`).
- Add automated `process_chain.json` verification inside `qc/` so skipped physical stages fail pre-render CI automatically.

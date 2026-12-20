# 7-Engine Production Recipes & Verified Fixes

Copy-pasteable deterministic patterns for every engine in AA Animation Skill.

---

## 1. Deterministic HTML / Canvas / Three.js (`window.seek(t)`)

Every HTML/WebGL scene MUST run as a pure function of time `t` (seconds):

```js
// Expose contract for render_seek.py
window.FPS = 30;
window.DUR = 24.0;
window.seek = async (t, skipRaf) => {
  StageCore.resetLayout();
  // Compute transforms strictly from `t` (using StageCore.mulberry32, seg, kf, logZoom)
  if (renderer && scene && camera) renderer.render(scene, camera);
  if (!skipRaf) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};
// Wait for document.fonts.ready + img.decode() first, then:
window.READY = true;
```

- **NVIDIA EGL Fix (Built into `render_seek.py`):** Automatically sets `__EGL_VENDOR_LIBRARY_FILENAMES` pointing to `libEGL_nvidia.so.0` when `/dev/nvidia0` exists so Chromium WebGL does not fall back to CPU `llvmpipe`.
- **Three.js ESM Import Rule:** Import ONLY `three.module.min.js` inside `<script type="module">` (never double-load `three.core.min.js`).
- **Circular Star Sprites:** Pass `new THREE.CanvasTexture(StageCore.createStarSpriteCanvas())` to `THREE.PointsMaterial` and keep star `z` in front of camera.
- **2.5D Depth Parallax (`lib/motion_engine/depthshot.js`):**
  ```js
  const shot = depthShot({
    canvas: 'gl', plate: 'img-plate', depth: 'img-depth', manual: true,
    t0: 0, dur: 12, dref: 0.5, sub: 6, shutter: 0.5 / 30,
    cam: (u) => ({ vx: 0.5, vy: 0.5, lz: StageCore.lerp(0, 0.35, StageCore.easeInOutCubic(u)), roll: 0, px: 0.04 * u, py: 0, pz: 0.25 })
  });
  // Inside window.seek(t): shot.render(t);
  ```
- **Isometric Apparatus & Exploded Diagrams (`lib/motion_engine/diagram_kit.js`):**
  Uses `DiagramKit.createIsoCamera()`, `drawIsoBox`, `drawIsoCylinder`, `drawSignalEdge`, and `drawFramedPlate` with 4-tone palettes (`TONES.paper`, `TONES.blueprint`, `TONES.obsidian`).

---

## 2. Workprint, Subframe Motion Blur & Quality Checks (`render_seek.py` + QA)

```bash
# 1. Measure voice pauses, BPM beat grid & musical drop first
python3 scripts/extract_audio_slice.py music_or_voice.mp3 --analyze --beats --json-out timing.json

# 2. Check layout collisions + Frame-0 poster
python3 scripts/render_seek.py scene.html --layout-check

# 3. Ultra-fast end-to-end rhythm workprint (640x360 @ 12fps)
python3 scripts/render_seek.py scene.html --workprint --render out/workprint.mp4 --audio slice.wav

# 4. Contact sheet + Draft preview (960x540 @ 30fps)
python3 scripts/render_seek.py scene.html --sheet out/contact.png --every 2.0
python3 scripts/render_seek.py scene.html --draft --render out/draft.mp4 --audio slice.wav

# 5. Final 1080p BT.709 Master with 180-deg shutter motion blur (4 subframes blended via tmix)
python3 scripts/render_seek.py scene.html --shutter-subframes 4 --render out/final.mp4 --audio mix.m4a --workers 3

# 6. Automated Flash, Motion & Broadcast Probes
python3 scripts/flash_check.py out/final.mp4
python3 scripts/motion_audit.py out/final.mp4
bash scripts/probe_mp4.sh out/final.mp4 1920x1080 30
```

---

## 3. Zero-Sample Procedural Foley & Audio Mastering (`scripts/build_sfx.py`)

Generates clean 48 kHz 24-bit WAV stems from cues JSON (17 types: `whoosh`, `pop`, `slide`, `marker`, `pencil`, `tick`, `snip`, `click`, `stamp`, `impact`, `boom`, `ticks`, `shimmer`, `drop`, `riser`, `heartbeat`, `clock`):

```bash
python3 scripts/build_sfx.py --list
python3 scripts/build_sfx.py --cues sfx_cues.json --out audio/sfx.wav
```

Master narration + SFX + ducked music (`-14 LUFS`, True Peak `<= -1.0 dBTP`):
```bash
ffmpeg -y -i narration.wav -i music.mp3 -i audio/sfx.wav -filter_complex \
  "[1:a]volume=-11dB[bg];[2:a]volume=-4dB[fx];[0:a][bg][fx]amix=inputs=3:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.3:LRA=11[aout]" \
  -map "[aout]" -c:a aac -b:a 256k mixed_audio.m4a
```

---

## 4. Blender 5.2 / 5.3 + Python (GTX 1650 4GB VRAM Safe)

### Critical Blender 5.x API Traps (Also Enforced by `scripts/bpy_52_lint.py`)
- **Engine name:** `scene.render.engine = 'BLENDER_EEVEE'` (NOT `BLENDER_EEVEE_NEXT`).
- **Color management:** `AgX` / `AgX - Medium High Contrast`.
- **Node trees:** Do NOT set `.use_nodes = True`; new materials/worlds already have `node_tree`.
- **Compositor 5.x:** `scene.compositing_node_group = bpy.data.node_groups.new('Comp', 'CompositorNodeTree')` + `NodeGroupOutput`.
- **Glare parameters:** In 5.x, glare parameters are `node.inputs['Type'] / ['Threshold'] / ['Strength'] / ['Size']` sockets!
- **Scalar vs Vector Math FRACT:** Scalar `ShaderNodeMath` uses `'FRACT'`; ONLY `ShaderNodeVectorMath` uses `'FRACTION'`.
- **ShaderNodeMix (RGBA mode):** Use `scene_core.mix_color_node()` — RGBA sockets are `inputs[0]` (Factor), `inputs[6]` (A), `inputs[7]` (B), and `outputs[2]` (Result).
- **Planetary Atmosphere Terminator Fix:** Never light a night side with an unconstrained Fresnel shell; use `scene_core.setup_terminator_rim()` (`Facing^7` multiplied by `LightPath.Is Camera Ray`).
- **F-Curves:** Stored in 5.x `channelbags` (`anim_curves.bake_channel` or `obj.keyframe_insert`).

### Footage as Light (Mixed-Source 3D Projection)
When animating turbulent texture/plasma on complex 3D forms: give the hero mesh a matte near-white slightly rough surface, set world background black with subtle room volume density, and project a contrast-graded animated video clip through narrow `SPOT` light image texture nodes (`spot.color <- Image Sequence`) in opposite warm/cool keys.

### Headless NVIDIA Offload
```bash
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia \
  flatpak run org.blender.Blender -b --factory-startup scene.blend -P render.py --python-exit-code 1
```

---

## 5. Manim, Simulation & Physics Engines

- **Manim (`3b1b/manim` & `ManimCommunity/manim`):** Use for mathematical derivations, orbital proofs, quantum tunneling wave-functions; export transparent alpha overlays (`manim -t`) and composite in Chromium/FFmpeg/Kdenlive.
- **Rapier3D / Physics / Cutaways:** Pre-bake multi-body collisions, orbital N-body tracks, or mechanical linkages deterministically into typed keyframes so `seek(t)` replays backwards and forwards cleanly without physics history drift.

---

## 6. Engine 8: Generative Plates, MoGe-2 Depth & VRAM Guardrails (`neuregex/freefield` pattern)

Adapted from open-weights ComfyUI orchestration (`freefield`):
1. **Preflight VRAM Routing Before Heavy Passes (`scripts/gpu_vram_guard.py`):**
   ```bash
   python3 scripts/gpu_vram_guard.py --engine blender --variant lite
   python3 scripts/gpu_vram_guard.py --engine comfy_ltx25 --variant lite
   ```
   - On `micro_4gb` GPUs (e.g. GTX 1650 Max-Q 4 GB), `gpu_vram_guard.py` enforces `<=2048px` textures, `<=24` EEVEE samples, and `<=3` Playwright workers.
   - `MoGe-2` depth estimation (`depth-map`, `0.66 GB` peak) fits locally even on 4 GB cards and outputs grayscale depth maps ready for WebGL2 `depthshot.js`.
   - Heavy diffusion workflows (`Wan 2.2 Fun Camera` `15.3 GB` full / `9.1 GB` lite; `FLUX 3 Klein` / `Qwen Relight` `5.3–21.5 GB`; `LTX-2.5` `27.3 GB` full / `17.8 GB` `w4a8` lite) route automatically to quantized `lite` packs (`nvfp4`/`w4a8`/`w6a8`) or Modal/RunPod offload when local VRAM is insufficient, evicting VRAM between engine switches (`POST /free` pattern).
2. **Schema-Driven Plate & Look Grammar (`cinema-video` / `relight`):** Combine ordered camera moves (`prefix + <=3 ordered moves + prompt + tempo + lens + lighting + palette`) when generating still plates or relit historical layers before compositing them deterministically under `depthshot.js` or Blender `Footage as Light`.

---

## 7. Unified One-Take Raymarched WebGL2 GLSL Lifecycle (`v5.2` Proven Pattern)

Use this pattern **whenever the viewer must watch one object continuously form, evolve, open, collapse, and transform** — zero external images, zero dip-to-black cuts, `< 250 MB` VRAM on a `4 GB` GTX 1650 (`~3m32s` for `1,743` frames @ `1920x1080`, `24 fps`, `--shutter-subframes 2`):

1. **Narration-Locked State Vector `evaluateState(t)`:** Drive every shader uniform (`uNebula`, `uProtostar`, `uStar`, `uStarR`, `uCutOpen`, `uShellLit`, `uIronDead`, `uImplode`, `uSupernova`, `uSnRadius`, `uRemnant`, `uPulsar`, `uMerger`, `uBH`, `uBhRs`, `uDisk`) smoothly with `smoothstep` / cubic easing keyed directly to exact `Kokoro-82M` word timestamps in `timeline.json`.
2. **True 3D Wedge Cutaway SDF (Flat Razor Normals + Protruding Core):**
   ```glsl
   vec3 rp = p; rp.xz = rot2(-0.55) * rp.xz;
   float halfAng = mix(0.0, 1.02, openU);
   vec3 n1 = vec3( cos(halfAng), 0.0, -sin(halfAng));
   vec3 n2 = vec3(-cos(halfAng), 0.0, -sin(halfAng));
   float dCutOut = -max(max(dot(rp, n1), dot(rp, n2)), -rp.y - 0.06 * R);
   float dFinal = min(max(length(p) - R, dCutOut), length(p) - coreR);
   ```
   To pin 2D leader dots **exactly** onto the left cutaway slice lip, take `(-sin(halfAng) * r, y, cos(halfAng) * r)` and apply the **inverse rotation `rot2(+0.55)`** before projecting via the exact same camera basis `(uCamPos, uCamFwd, uCamRight, uCamUp, uFovScale)` used by the fragment shader.
3. **Curved-Ray Geodesic Black Hole (No Dotted Disk Slicing):**
   - Integrate `accel = -1.5 * Rs * h2 * p / pow(r2, 2.5)` over `~96` adaptive steps (`dt` tightened near the accretion plane `abs(prevYP)`).
   - **Critical fix:** Always test **exact plane crossings** (`if (prevYP * yP <= 0.0 || abs(yP) < hDisk * 1.6)`) and interpolate `hp = mix(p, nextP, abs(prevYP) / (abs(prevYP) + abs(yP)))` — eliminates stepping dots across thin Keplerian rings.
   - **Leader projection:** Gravitational lensing optically enlarges the shadow radius from `1.5 * Rs` to the critical impact parameter **`b_crit = 3*sqrt(3)/2 * Rs ≈ 2.598 * Rs`**. Pin photon-ring callouts at `[-2.58 * Rs, 0, 0]`, never `[-1.5 * Rs, 0, 0]`.
4. **Closed B&W + 1-Accent Discipline:** Keep chromatic pixel share strictly `~0.5%–4.5%` using scalar luminance `lum` + scalar accent `acc` mapped cleanly inside `#060607` ink, `#EFE9DD` parchment, and `#F5931E` Solar Amber (tighten `smoothstep` thresholds rather than letting whole disks clip solid orange).
5. **Known Trade-offs to Improve Next:** Use `pow(1.0 - abs(fbm*2.0 - 1.0), 3.6)` ridged tendrils + self-shadowing for denser nebula dust; use round sphere-cell distance (`fract(...) - 0.5`) instead of `floor()` hash squares for supernova sparks; prefer `--crf 21–23` for web trailers (`crf 17` + animated grain hits `~21 Mbps` / `189 MB` per 72s).

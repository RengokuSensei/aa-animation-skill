# 5-Engine Production Recipes

Copy-pasteable deterministic patterns for every engine in the stack.

---

## 1. Deterministic HTML / Canvas / Three.js (`window.seek(t)`)

Every HTML/WebGL animation MUST be a pure function of `t` (seconds):

```js
// Seeded PRNG (never Math.random)
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Clamped cubic ease-out
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

// Master deterministic hook for Playwright / HyperFrames
window.seek = async (t) => {
  // Update all DOM / SVG / Canvas / Three.js transforms from `t` alone
  // For Three.js: renderer.render(scene, camera);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};
```

- **Headless WebGL (Three.js):** Use `render_seek.py` (which tries NVIDIA ANGLE GL offload first and falls back to SwiftShader).
- **Three.js ESM Import Rule:** Import ONLY `three.module.min.js` inside `<script type="module">`. NEVER add a separate `<script>` tag for `three.core.min.js` (`three.module.min.js` imports `./three.core.min.js` internally; loading it directly causes an ESM `SyntaxError`).
- **Circular Star Sprites:** Always pass `new THREE.CanvasTexture(StageCore.createStarSpriteCanvas())` as `map` on `THREE.PointsMaterial` and keep particle `z` coordinates strictly in front of the camera (`z < camera.position.z - 20`), otherwise points render as giant grey squares.
- **Responsive Viewport (`--draft` `960x540` safety):** Always size stage/canvas CSS as `width: 100%; height: 100%; overflow: hidden;` while keeping canvas buffer attributes `width="1920" height="1080"`.
- **CartoonRig Signature:** `CartoonRig.drawCartoonScientist(ctx, x, y, scale, spec, pose, t)` always takes `scale` as the 4th argument before `spec`, `pose`, and `t`.
- **Visual Plate Hygiene:** Always inspect archival/NASA/JWST image plates before building a scene; never rely on filename labels alone.
- **Fonts & Images:** Wait for `await document.fonts.ready` and all `img.decode()` before setting `window.READY = true`.

---

## 2. Remotion (`useCurrentFrame` + Measured Timing)

- Drive all scenes from measured `timing.json` (generated from narration audio), never guessed frame counts.
- Always clamp `interpolate(..., { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`.
- Use `fontVariantNumeric: 'tabular-nums'` for all animated counters; round before `Intl.NumberFormat`.

---

## 3. Blender 5.2 + Python (GTX 1650 4GB VRAM Safe)

### API Rules (Blender 5.2)
- **Render engine:** `scene.render.engine = 'BLENDER_EEVEE'` (NOT `BLENDER_EEVEE_NEXT` in 5.2).
- **Color management:** `scene.view_settings.view_transform = 'AgX'`, `scene.view_settings.look = 'AgX - Medium High Contrast'`.
- **Node trees:** New materials/worlds already have `node_tree`; do NOT set `use_nodes = True` (deprecated).
- **F-Curves:** Blender 5.x stores F-curves in channelbags (`obj.keyframe_insert(...)` directly, never `action.fcurves`).
- **Principled BSDF:** Use `'Emission Color'` and `'Emission Strength'`, `'Specular IOR Level'`, `'Coat Weight'`.
- **Fast Haze (Zero Volumetric Noise):** From `keep-warm` — compute distance haze/glow in shader nodes (`Camera Data -> View Z Depth -> Map Range -> Mix Shader`) instead of raymarched volume scatter.
- **Mesh Performance:** Use `mesh.vertices.foreach_set('co', flat_coords)` instead of Python vertex loops.

### Headless NVIDIA Launch
```bash
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia \
  flatpak run org.blender.Blender -b scene.blend -P render.py
```

---

## 4. Manim (CE) & Scientific Viz (`yt` / ParaView)

- **Manim:** Use for equations, vector fields, geometric proofs, and orbital diagrams. Export transparent MOV/WebM (`manim -t`) to composite over Blender/HTML backgrounds.
- **`yt` / ParaView:** Use `pvbatch` or `yt.create_scene` for authentic astrophysical volumetric renders, HDF5/FITS simulations, and streamlines; export 16-bit PNG sequences and grade in Blender/FFmpeg.

---

## 5. FFmpeg Broadcast Export & Audio Mix

### Audio Mix (`-14 LUFS`, Narration-First)
```bash
# Duck music (-9 dB) under narration and normalize to -14 LUFS
ffmpeg -y -i narration.wav -i music.mp3 -filter_complex \
  "[1:a]volume=-9dB[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.3:LRA=11[aout]" \
  -map "[aout]" -c:a aac -b:a 256k mixed_audio.m4a
```

### Final BT.709 TV-Range H.264 Mux
```bash
ffmpeg -y -framerate 30 -i frames/f_%05d.png -i mixed_audio.m4a \
  -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a copy -movflags +faststart out/final.mp4
```

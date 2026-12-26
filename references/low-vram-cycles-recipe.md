# Low-VRAM Cycles Hero Recipe (`3–4 GB` GPU vs. Cloud `Tesla T4 15 GB`)

> Benchmarked empirically on **2026-12-26** using the exact same `EP03 Opening v2` `1920×1080` *AgX — Medium High Contrast* Cycles hero scenes (**B2 Superionic Cutaway + Macro Lattice, B3 Mars Ingenuity, B4 Le Verrier Parchment + Neptune, B5 Wide Solar System + ‘Oumuamua**).

---

## 1. The Counterintuitive Hardware Benchmark Table

| Machine / GPU | Blender | Cycles Backend | OIDN Denoiser | Resolution / Samples | Measured Time | Peak VRAM (Blender / `nvidia-smi`) |
|---|---|---|---|---|---|---|
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | `CPU` (`False`) | `1080p`, `48` smp (`B2` wide) | `59.84s/f` *(~42s CPU OIDN stall!)* | `506.7 MB` / `—` |
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | **`GPU` (`True`)** | `1080p`, `32` smp (`B2–B5` + bloom) | **`4.00–14.09s/f`** *(avg `~7.5s/f`)* | **`610.7 MB`** / `1,733 MiB` |
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | **`GPU` (`True`)** | `1080p`, `16` smp (`B4` anim, `154f`, `persistent_data`) | **`2.73s/f`** (`420.5s` / `3.7 MB`) | `~600 MB` / **`1,685 MiB`** |
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | **`GPU` (`True`)** | `1080p`, `16` smp (`B5` anim, `249f`, `persistent_data`) | **`2.71s/f`** (`673.7s` / `8.0 MB`) | `~600 MB` / **`1,631 MiB`** |
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | **`GPU` (`True`)** | `1080p`, `16` smp (`B3` anim, `239f`, `persistent_data`) | **`2.60s/f`** (`621.3s` / `27 MB`) | `~600 MB` / **`1,693 MiB`** |
| **Colab Tesla T4 (`15 GB`, 2 Xeon vCPU)** | `4.2.5 LTS` | `OPTIX` | **`GPU` (`True`)** | `1080p`, `16` smp (`B2` glass+DoF, `303f`) | **`6.74s/f`** (`2,042.2s` / `18 MB`) | `~605 MB` / **`1,689 MiB`** |
| **Local GTX 1650 Max-Q (`4 GB`, i7-11800H 16T)** | `5.3.0` | `CUDA` | `GPU` (`True`) | `1080p`, `16` smp (`B5` anim, no bloom) | `8.38s/f` *(steady f=1)* | Fits `< 1.8 GB` |
| **Local GTX 1650 Max-Q (`4 GB`, i7-11800H 16T)** | `5.3.0` | `OPTIX` | `GPU` (`True`) | `1080p`, `16` smp (`B5` anim, no bloom) | `8.41s/f` *(0% gain — no RT cores)* | Fits `< 1.8 GB` |
| **Local GTX 1650 Max-Q (`4 GB`, i7-11800H 16T)** | `5.3.0` | **`CUDA`** | **`CPU` (`False`)** | `1080p`, `16` smp (`B5` anim, no bloom) | **`6.83s/f` (fastest local!)** | Lowest VRAM (frees OIDN buffers) |

### Key Takeaways (Never Guess — Measure!)
1. **The `610.7 MB` surprise:** A full-HD `1920×1080` photoreal Cycles scene (AgX + multi-bounce glass + procedural noise/Voronoi + 2K image textures + 2,200 instanced stars) consumes only **`~610 MB` inside Blender (`~1.7 GB` total CUDA context)** — it fits comfortably inside a **`3–4 GB` laptop GPU** without dropping resolution.
2. **Opposite OIDN rule per machine class:**
   - **Cloud `T4 / L4 / RTX` (weak `2 vCPU`, strong Tensor/RT cores):** **ALWAYS set `sc.cycles.denoising_use_gpu = True` + `OPTIX`** (`~10×` faster than 2-vCPU Xeon OIDN!).
   - **Laptop `GTX 1650 / TU117` (no RT cores, strong `8C/16T` CPU):** **ALWAYS set `CUDA` + `denoising_use_gpu = False`** (`23%` faster than TU117 GPU OIDN AND keeps extra VRAM headroom for textures/BVH!).
3. **Headless Colab container trap:** `sc.cycles.denoiser = 'OPTIX'` crashes at frame end with `RuntimeError: Failed to create OptiX denoiser` on headless Linux containers lacking `libnvoptix` denoiser libs. Use **`'OPENIMAGEDENOISE'`** (`RGB_ALBEDO_NORMAL`) everywhere.
4. **Blender `5.3.0` API breaking change:** `Scene.node_tree` was removed in Blender `5.3.0` (`compositing_node_group` replaces legacy compositor tree access). Always guard compositor setup with `if hasattr(sc, "node_tree"):` or offload bloom cleanly to **FFmpeg** (saves `~1.0–1.1s/frame`!).

---

## 2. Exact `3–4 GB` VRAM Cycles Preset (Copy-Paste)

Use this profile for **local `GTX 1650` hero stills & short B-roll**, or switch `IS_CLOUD_RTX=1` for **`Colab T4 / Kaggle T4×2 / RTX`**:

```python
import bpy, os

IS_CLOUD_RTX = os.environ.get("IS_CLOUD_RTX", "0") == "1"  # True on T4/L4/RTX, False on GTX 1650!

sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
backend = 'OPTIX' if IS_CLOUD_RTX else 'CUDA'
prefs.compute_device_type = backend
prefs.refresh_devices()
for d in prefs.devices:
    d.use = (d.type == backend)

sc.cycles.device = 'GPU'
sc.cycles.samples = 16            # 32 for Gate-2 stills, 16-20 for 30fps motion
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.045  # 0.03 stills / 0.045 animations
sc.cycles.use_denoising = True
sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
sc.cycles.denoising_use_gpu = IS_CLOUD_RTX  # False on GTX 1650 + 8C/16T CPU!

# Tight light-path budget: ~1.8x faster rays, zero visual loss on space/hard-surface scenes
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 2
sc.cycles.transmission_bounces = 4
sc.cycles.transparent_max_bounces = 4

# Huge animation win: keep BVH, textures & CUDA kernels resident across frames
sc.render.use_persistent_data = True

# Fast frame output (saves ~1.2s/f over PNG compression; encode lossless/CRF17 MP4 after!)
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 93

sc.view_settings.view_transform = 'AgX'
try:
    sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception:
    pass
```

### Blender `4.2 → 5.3` Safe Bloom Strategy
- On Blender `4.2–5.2`, `gl.quality = 'LOW'` runs Fog Glow in `~0.2s/f` (vs `1.1s/f` for `'HIGH'`).
- On Blender `5.3+` (or for maximum throughput everywhere), set `sc.use_nodes = False` and add optical Fog Glow in **FFmpeg** (`0.02s/f` multi-threaded!):
  ```bash
  ffmpeg -i raw_%04d.jpg -filter_complex \
    "[0:v]split[a][b];[b]lutyuv=y='if(gt(val,185),val,0)',gblur=sigma=18[gl];[a][gl]blend=all_mode=screen:all_opacity=0.28[v]" \
    -map "[v]" -c:v libx264 -crf 17 -pix_fmt yuv420p -colorspace bt709 out.mp4
  ```

---

## 3. Seven Rules to Stay Below `2.5 GB` Peak VRAM Without Losing Quality

1. **Merge static scatter into single `bmesh` objects** (e.g., 2,200 stars in 3 material buckets, 360 asteroids in 1 mesh) — cuts BVH build & per-object GPU sync from `4s` to `0.2s`.
2. **Use exact analytical `bmesh` shells instead of Booleans** (`make_cutaway_sphere`) — zero manifold bugs, zero subdivision bloat.
3. **Never stack `Emission Strength > 1.0` on opaque colored spheres** — it turns blood-ruby `#94060c` into pastel pink under AgX. Keep strong emission strictly for proton trails, corona edges, and stars; keep spheres glossy (`Roughness 0.12`, `Coat Weight 1.0`, `Emission 0.15–0.25`).
4. **Build typography/manuscripts externally with PIL + Serif TTF (`<= 2K`)** — headless Blender often lacks `PIL`, and crisp 2D canvas/TTF textures cost only `~10 MB` VRAM.
5. **Keep `use_persistent_data = True` and auto-resume (`if exists: continue`)** so multi-hundred-frame cloud or laptop runs never lose progress.
6. **Cap external texture plates to `<= 2048px`** (use `gpu_vram_guard.py` before mixing 4K HDRIs or heavy PBR packs).
7. **Always feather canvas/overlay radial gradients onto the full `1920×1080` rect** (`ctx.fillRect(0, 0, W, H)`), never a cropped corner box that clips the circle radius.

---

## 4. Hybrid Cloud + Local Production Split (Fastest Turnaround)

- **Gate-2 Hero Stills (`5` shots @ `1080p`, `32` smp):** Run on **Colab T4** (`~40–70s` total) or **local GTX 1650** (`~35–60s` total).
- **Heavy Hero Animations (`300–1,000+` frames):** Offload detached (`nohup`) to **Colab T4** (`1.6–2.7s/f` simple scenes; `~4–6s/f` glass/transmission) or shard across **Kaggle `T4×2`** (`26–30 hrs/wk`), writing **1 MP4 per clip** (`tar` download).
- **Fast Motion-Graphics / Spacecraft / Infographics:** Render locally with **`Three.js + three_post.js` (`samples: 0`)** at **`~15 fps` @ `1080p30`** (`916f` in `~45s`!).
- **Final Seam & Audio Master:** Composite transparent RGBA HUD overlays + **`EP01_LOGO_WIPE_TRANSPARENT.webm`** (`-c:v libvpx-vp9` before `-i`, cut at `f24` = `0.80s`) + two-pass `-14.0 LUFS` audio in **FFmpeg BT.709**.

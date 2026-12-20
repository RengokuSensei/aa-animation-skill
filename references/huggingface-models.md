# Open-Weights Hugging Face & Local-vs-Cloud Model Matrix (`v5.0`)

Verified model footprints & README requirements routed cleanly across **`micro_4gb` local GPU/CPU** (`GTX 1650 Max-Q 4 GB`) vs **cloud / high-VRAM workstation GPUs** (`Colab / RunPod / Modal`, `12–48 GB+`) via `scripts/gpu_vram_guard.py`.

---

## 1. Local 4 GB Tier (Zero Cloud Required)

| Task | Model / Tool | License | Est. Footprint | Usage in AA Animation Pipeline |
|---|---|---|---|---|
| **Exact-Timing Local TTS** | `Kokoro-82M` (`~/work/video-system/audio/models/kokoro-v1.0.onnx` + `voices-v1.0.bin`) | Apache 2.0 | `~0.35 GB` | Neural voice + exact ONNX duration-head word timings (`timings.json`) |
| **Local Expressive TTS / Cloning** | `debpalash/VoiceStudio` (check license!) / `ResembleAI/chatterbox` | AGPL-3.0 / MIT | `CPU / >=4–8 GB` | Local ElevenLabs-style cloning (`VoiceStudio`: verify AGPL-3.0 vs commercial client work) |
| **Monocular Depth Map** | `depth-anything/Depth-Anything-V2-Small-hf` | Apache 2.0 | `~0.20 GB` | Instant normalized depth maps -> `depthshot.js` 2.5D parallax |
| **Geometric Depth & Normals** | `Comfy-Org/MoGe` (`moge_2_vitl_normal_fp16`) | MIT | `0.66 GB` | Metric depth + surface normals for `depthshot.js` & lighting |
| **Forced Word Alignment** | `m-bain/whisperX` (`small` / `medium`) | BSD-4-Clause | `~1.6 GB` | Word-level timestamps (`--whisperx`) for bilingual Hinglish / English VO |
| **Local CAD / Rigging / Mesh** | `Sculta` / `Forma` / `Hullyeah` / `BoneDry` (pure-Rust WASM) | Open-Source | `< 0.1 GB RAM` | Instant watertight mechanical CAD, mesh repair, kinematics & CCD lint with **0 GPU VRAM** |

---

## 2. Cloud / High-VRAM Tier (`>= 6–24+ GB` — Do NOT Force on 4 GB Laptop)

Verified directly from each upstream repository's README:

| Task | Repo / Model | License | Verified Hardware / VRAM | Best Pipeline Role |
|---|---|---|---|---|
| **Image-to-3D Structured Latents** | [`microsoft/TRELLIS`](https://github.com/microsoft/TRELLIS) / `TRELLIS.2-4B` | MIT | `>= 16 GB NVIDIA` (A100/A6000 verified) | Generate hero textured GLB props -> Blender `5.2+` / `Hullyeah` |
| **Image-to-3D Shape & Texture** | [`Tencent-Hunyuan/Hunyuan3D-2`](https://github.com/Tencent-Hunyuan/Hunyuan3D-2) | Community | `6 GB` shape / `16 GB` shape+texture (`2mini` lighter) | Rapid prop/environment mesh generation on cloud/workstation |
| **Single-Image 3D Reconstruction** | [`facebookresearch/sam-3d-objects`](https://github.com/facebookresearch/sam-3d-objects) | SAM License | Workstation / Cloud CUDA | Extract segmented 3D objects from real reference photos |
| **Pixel-Aligned Image-to-3D** | [`TencentARC/Pixal3D`](https://github.com/TencentARC/Pixal3D) | MIT | Cloud CUDA (`natten` compile) | High-fidelity pixel-aligned image-to-3D assets |
| **Part-Level 3D Generation** | [`NVlabs/PartPacker`](https://github.com/NVlabs/PartPacker) | NVIDIA | RTX `3090`/`4090` (CUDA 12.1/12.4) | Separable multi-part 3D objects ready for rigging/cutaways |
| **Auto Skeleton Rigging** | [`VAST-AI-Research/UniRig`](https://github.com/VAST-AI-Research/UniRig) | Open-Source | Cloud CUDA (`spconv`/`torch_scatter`) | Auto-rig static `.glb` assets into animated skeletons |
| **Rig & Animate 3D Meshes** | [`Seed3D/Puppeteer`](https://github.com/Seed3D/Puppeteer) | Open-Source | Cloud CUDA (PyTorch 2.1 / CUDA 11.8) | Joint skeleton + animation synthesis |
| **Text-to-3D Human Motion** | [`Tencent-Hunyuan/HY-Motion-1.0`](https://github.com/Tencent-Hunyuan/HY-Motion-1.0) | Community | Cloud CUDA (`1.0B` + `FlowHMR` V2M) | Human skeletal animation sequences from text/video |
| **Text/Image-to-3D Worlds** | [`Tencent-Hunyuan/HunyuanWorld-1.0`](https://github.com/Tencent-Hunyuan/HunyuanWorld-1.0) | Community | Cloud CUDA (`lite` quantized available) | Explorable 3D scenes & panoramas |
| **Local Desktop Image-to-3D** | [`lightningpixel/modly`](https://github.com/lightningpixel/modly) | Open-Source | Local GPU desktop app (depends on chosen model) | GUI front-end for open photo-to-3D workflows |
| **Self-Hosted AI Video** | [`lcy362/agnes-video-generator`](https://github.com/lcy362/agnes-video-generator) | MIT | Self-hosted Web/Desktop | Open-source text/image-to-video backend option |
| **I2V / T2V Video Plates** | `QuantStack/Wan2.2-TI2V-5B-GGUF` / `Lightricks/LTX-2.5` (`w4a8`) | Apache 2.0 / Comm. | `~6.8 GB` (`Wan2.2`) / `17.8 GB` (`LTX-2.5`) | Optional generated motion plates via `freefield` `lite` |
| **AI Score / Foley Stems** | `Comfy-Org/ACE-Step-1.5` / `stabilityai/stable-audio-open-1.0` | Apache 2.0 / Comm. | `~8.5 GB` / `~6.5 GB` | Supplementary ambient beds alongside `build_sfx.py` |

*(Research reference also tracked: `kangyeolk/AnimeCeleb` dataset for anime head animation.)*

---

## 3. Preflight Rule

Always validate against live VRAM before running any heavy local/AI engine:
```bash
python3 scripts/gpu_vram_guard.py --engine hf_kokoro_82m
python3 scripts/gpu_vram_guard.py --engine blender
python3 scripts/gpu_vram_guard.py --engine hf_hunyuan3d_2
```

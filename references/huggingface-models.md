# Open-Weights Hugging Face & Local-First Model Matrix

Verified Hugging Face open-weights models routed cleanly across **`micro_4gb` local GPU/CPU** (e.g. GTX 1650 Max-Q) vs **cloud/workstation GPU (`12GB–48GB+`, Modal / RunPod / ComfyUI `lite`)** via `scripts/gpu_vram_guard.py`.

---

## 1. Local 4 GB Tier Models (Zero Cloud Required)

| Task | Model ID | License | Est. Footprint | Usage in AA Animation Pipeline |
|---|---|---|---|---|
| **Natural Draft / Pre-Timing TTS** | `hexgrad/Kokoro-82M` | Apache 2.0 | `~0.35 GB` | Synthesize crystal-clear scratch narration to lock animation pauses before final human voiceover recording |
| **Expressive TTS Drafts** | `ResembleAI/chatterbox` | MIT | `~2.8 GB` | Expressive narration timing mockups (CPU offload safe on 16GB RAM) |
| **Monocular Depth Map** | `depth-anything/Depth-Anything-V2-Small-hf` | Apache 2.0 | `~0.20 GB` | Instant normalized grayscale depth maps from historical photos -> `depthshot.js` 2.5D parallax |
| **Geometric Depth / Normals** | `Comfy-Org/MoGe` (`moge_2_vitl_normal_fp16`) | MIT | `0.66 GB` | High-precision metric depth + surface normals for `depthshot.js` & lighting |
| **Forced Syllable Alignment** | `m-bain/whisperX` (`small` / `medium`) | BSD-4-Clause | `~1.6 GB` | Word-level timestamps (`--whisperx`) for bilingual Hinglish / English voiceovers -> `extract_audio_slice.py` |

---

## 2. Cloud / High-VRAM Tier (`freefield` ComfyUI `lite` / Modal / RunPod)

| Task | Model ID | License | Est. VRAM (`lite`) | Usage in AA Animation Pipeline |
|---|---|---|---|---|
| **I2V / T2V 5B (GGUF Q4)** | `QuantStack/Wan2.2-TI2V-5B-GGUF` | Apache 2.0 | `~6.8 GB` | Quantized plate-to-motion clips (`>=8–12 GB` GPU or cloud offload) |
| **Cinematic I2V Motion** | `Lightricks/LTX-2.5` (`w4a8` lite) | LTX Community | `17.8 GB` | Long cinematic video plates (`gpu_vram_guard.py --engine comfy_ltx25`) |
| **Image-to-3D Mesh / GLB** | `microsoft/TRELLIS.2-4B` | MIT | `~14.0 GB` | Generate textured 3D props -> import cleanly into Blender `5.3` / Three.js |
| **AI Score / Stems** | `Comfy-Org/ACE-Step-1.5` | Apache 2.0 | `~8.5 GB` | Optional generative music/ambient stems when procedural NumPy synthesis is supplemented |
| **AI Foley & Ambience** | `stabilityai/stable-audio-open-1.0` | Community | `~6.5 GB` | Optional custom organic textures alongside deterministic `build_sfx.py` cues |

---

## 3. Preflight Rule

Always validate target models against live GPU VRAM before executing:
```bash
python3 scripts/gpu_vram_guard.py --engine hf_kokoro_82m
python3 scripts/gpu_vram_guard.py --engine hf_depth_anything_v2
python3 scripts/gpu_vram_guard.py --engine hf_trellis2_3d
```

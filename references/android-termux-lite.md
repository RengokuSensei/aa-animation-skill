# Android / Termux Lite Runtime Spec (`aa-animation-skill` Lite Profile)

**Goal:** Run lightweight 2D documentary assembly, narration synthesis, and rendering directly on an **ARM64 Android phone** via **Termux** (Linux userland, zero laptop, zero CUDA GPU) — while keeping the full desktop `Three.js` / `Blender 5.2` / `Colab T4` studio untouched.

## 1. Current Core Weight Audit (Already Lean!)
- `.agents/skills/aa-animation-skill/` core is **~`5.4 MB`** total (`lib/` `3.3 MB`, `assets/` `1.5 MB`, `scripts/` `308 KB`, `references/` `224 KB`).
- Never bundle reference clones (`/home/aditya/studio_repos/aa_animation_sources/`) or AI models into the Android app bundle.

## 2. What Runs Natively on Android (Termux ARM64) vs Cloud T4
| Stage | Termux / Android CPU (`4–8 GB RAM`) | Colab T4 Cloud GPU (`14.56 GiB VRAM`) |
|---|---|---|
| **Script & Timing** | Pure Python / Node.js JSON editing | `FreeLLMAPI` multi-model fact-check & polish |
| **Hindi / English TTS** | **`Piper` single-speaker ONNX (`~60 MB`)** — faster than real-time on ARM64 CPU! | **Training / fine-tuning** a consented single-speaker voice (`Piper` VITS / `Kokoro` / `F5-TTS`) |
| **Transcription / Align** | `whisper.cpp` `tiny`/`base` `q5` (`~75–140 MB`) | `WhisperX` `large-v3` word-level Hindi alignment |
| **Character & Diagrams** | **Pure JS Canvas 2D / SVG** (`norwegian_cat_host.js` `~12 KB`, charts, `dynamic-article`) + **pure-CPU C++ 3D (`g++ -O2`, `cpp-3d-styles`)** | Heavy `Three.js` GLSL, `Blender 5.2`, `Hunyuan3D-2` / `TRELLIS` |
| **Frame Rasterization** | Headless Chromium (`--swiftshader`) **or** `node-canvas` / `pycairo` @ `1280×720 24fps` (`--workers 1–2`) | `1920×1080 30fps` multi-worker + shutter subframes |
| **Mux & Loudnorm** | Termux `ffmpeg` (`libx264 -preset veryfast -threads 4`, `two-pass loudnorm`) | Same |

## 3. Consented Single-Speaker Voice Patch (Ethical & Lightweight)
- **Strict rule:** **Never** scrape or clone a real creator's/narrator's voice from copyrighted documentaries without explicit written consent.
- **Two compliant ways to get a fast single-voice Hindi model:**
  1. **Your Own Voice (Best & Unique Brand):** Record `15–30 min` of clean, dry speech in a quiet room (phone mic close, constant distance, zero echo/music, `48 kHz mono WAV`, natural documentary pacing).
  2. **Permissively Licensed Single Speaker:** Use `CC0` / `CC-BY` / `Apache-2.0` Hindi speech (e.g. *AI4Bharat IndicVoices*, *Mozilla Common Voice Hindi*, or preset voices inside `Kokoro`/`Piper`).
- **Colab T4 Training → Android Export:**
  - Slice audio into `3–10s` utterances + verified transcripts → normalize `-20 LUFS`.
  - Fine-tune a single-speaker **`Piper` (VITS)** checkpoint on **Colab T4** (`~1–3 hrs` for crisp Hindi prosody) → export **one `model.onnx` (`~60 MB`) + `model.onnx.json`**!
  - Drop both files into `tts_engines/models/piper_hi/` — runs **offline on both Linux desktop and Android Termux (`piper --model ... --output_file out.wav`)** with zero GPU!

## 4. Android Lite Packaging Rules (For Every New Scene)
1. Prefer **Canvas 2D + SVG + small textures (`≤ 1024 px`)** when `window.LITE_MODE = true`.
2. Disable heavy `WebGL` bloom / DoF / multi-pass post shaders on `ARM64` software GL.
3. Keep reusable rigs pure procedural JS (**`< 20 KB`**, zero external asset fetches, like `norwegian_cat_host.js`).
4. Target `1280×720 @ 24 fps` draft on-device (`-preset veryfast -crf 23 -threads 4`); keep `1080p30` final master rendering optional on desktop/Colab.
5. Keep `TMPDIR` on internal flash storage with `≥ 4 GB` free; never write giant uncompressed PNG sequences when piping MJPEG/RAW directly into `ffmpeg` stdin.

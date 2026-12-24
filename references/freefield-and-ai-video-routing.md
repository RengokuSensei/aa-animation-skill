# Freefield Open-Weights Studio & AI Video-Gen Sakuga Rules (`v5.5`)

> **Why this file exists:** Two hard-won lessons from December 2026 channel-intro production:
> 1. Never forget we already have [`neuregex/freefield`](https://github.com/neuregex/freefield.git) cloned locally (`~/studio_repos/aa_animation_sources/freefield`) — know **exactly** what fits locally (`4 GB` VRAM) vs. what runs on a `~$0.20/hr` rented `24 GB` GPU.
> 2. **Pinning a finished wide group poster as Frame 0 in I2V creates a stiff "motion comic"**, not anime fight sakuga.

---

## 1. `freefield` Video Apps — Measured VRAM & Hardware Routing

Your local laptop (`GTX 1650 Max-Q 4 GB VRAM · 16 GB RAM · ~29 GB free disk`) **cannot** run Freefield's video-generation packs locally (`gpu_vram_guard.py` enforces this). Use **RunPod / Vast.ai (`24 GB` RTX 3090 ≈ `$0.20/hr`)** or **Modal (L40S/H100)** via `freefield/docs/cloud-gpus.md`:

| Freefield App | Open-Weight Model | Peak VRAM / Pack Size | Best Use Case |
|---|---|---:|---|
| **`genjutsu`** | `LTX-2.5 22B` + Ingredients IC-LoRA | **`22.8 GB`** (`24 GB` tight) | **Best for multi-angle anime fights:** takes a character sheet (people + props + courtyard side-by-side) and composes **fresh dynamic motion**, zero frozen first frame! |
| **`mixed-media`** | `FLUX 3 Klein` + `LTX-2.5` Union Control Canny | **`22.1 GB`** (`24 GB` tight) | **100% original choreography:** render a rough fast 3D blockout fight in Blender locally (`~30s`), then let `mixed-media` redraw every frame into chiaroscuro ink anime! |
| **`camera-moves`** (`lite` pack) | `Wan 2.2 Fun Camera 14B` (`w4a8`) | **`15.3 GB`** (`27.57 GB` download) | True 3D camera orbits, whip-pans, crash zooms, and rolls (`4-step` fast preset). |
| **`motion-transfer`** | `Wan Animate 2` (`int8`) | **`16.6 GB`** | Animates your character sheet from a **driving video you own** (never copyrighted third-party footage). |
| **`video` / `video-t2v`** | `LTX-2.5 22B` distilled (`int8`) | **`21.5 GB`** | General video + synchronized audio generation. |
| **`video-h3`** (`h3-video`) | `MiniMax H3` | **`75.7 GB`** download | Requires **`48 GB+`** GPU (`L40S` / `H100`). |
| **`FreeVideo` (external, Apache-2.0)** — [`FlashML-org/FreeVideo`](https://github.com/FlashML-org/FreeVideo) | `MiniMax H3` via **8-step `VDN-H3`** (Video DeltaNet hybrid attention) | **`8 GB+` VRAM** · **`16 GB` RAM** · **CUDA SM `8.0+`** (RTX 30+) | **Cannot run locally on GTX 1650 Max-Q (`SM 7.5 Turing, 4 GB VRAM`, 27 GB free on `/mnt/adi`).** Use via rented `RTX 3090/4090` (`freevideo server --listen` + SSH tunnel) for **1–2 atmospheric hero establishing shots** only; keep scientific diagrams, spectra, and text in deterministic code! |

### Adapting `FreeVideo` Ideas Locally (Zero Incompatible Downloads)
Even without SM 8.0+ hardware, `aa-animation-skill` adopts three patterns from `FreeVideo`'s Adaptive Execution Planner (`docs/execution-planning.md`):
1. **Preflight Reject Over OOM Crash:** Measure live VRAM/RAM/disk via `gpu_vram_guard.py` before launching any heavy render and report shortfalls cleanly instead of crashing mid-chunk.
2. **Preview-First Two-Pass Workflow:** Half-res / interactive template approval (`review_5min_template.html`) *before* committing full `1080p30` encoding (matches our 3-Gate & 5-min Chunk laws).
3. **Timing History Estimates:** Log measured fps/duration per chunk so future chunk ETA forecasts use real local benchmarks.

*Note: `freefield` and `FreeVideo` are Apache/open-weights with zero commercial "prominent person" corporate filtering blocks on stylized/original characters — still respect publicity rights & copyright on monetized YouTube uploads.*

---

## 2. Anti-"Motion Comic" Law (Google Flow / `Omni 1.2 Flash` / `Veo 3.1`)

Measured 4 fps optical motion delta from real Dec 2026 channel-intro production:
- **Pinned First-Frame Wide Group Posters (STIFF):** `vid1 = 16.19`, `vid2 = 17.00`, `vid4 = 11.25` — camera and character bodies stayed nearly frozen while sparks wiggled over the still JPEG.
- **Dynamic Energy Burst / Continuous Tunnel (GOOD):** `vid3 = 30.72` (max `65.12`), `vid6 = 41.63` (max `66.79`).

**Rules for any AI video-gen shot going forward:**
1. **Reserve pinned First-Frame I2V strictly for:** vortex dives, zoom tunnels, macro eye plunges, and calm atmospheric push-ins.
2. **Use unpinned `Ingredients` mode (character sheet / single-hero crops, NO locked Frame 0!)** for any action, clash, run, leap, or dramatic reveal — **1 hero per `3–5s` clip**, explicit **orbiting / tracking / whip-pan camera**, **never** `"locked horizon"` or `"exact opening pose"`.
3. **Draft cheap first:** In `Omni 1.2 Flash`, test timing at `360p` (`5 credits` / `5s`), keep only winning takes, then upscale winners to `1080p` (`16:9`). Do **not** use `Extend` across a cut to a new team/setting/palette — generate separate clips and hard-cut on audio transients!
4. **Never combine real modern names + portrait likenesses:** Prompts naming real modern figures (e.g., *Einstein*, *Tesla*, *Newton*) trigger Flow's `"prominent person"` block. Use **role/costume archetypes** (`"Victorian electrical engineer"`, `"white-haired physicist"`) — or better yet, **original stylized anime-archetype character designs** (clears filters reliably AND stays rights-safe for monetized channels!).
5. **Preserve platform provenance marks:** Never strip/delogo a generator's visible corner provenance mark without explicit legal right.
6. **Local post-production owns precision:** Always trim off sluggish `0.0–1.5s` dead startups using a 12 fps motion scan, add **1–2 frame inverted sakuga flashes + 3-frame hitstop + decay shake + crisp code vector equations** (zero AI-garbled text!), and master to `-14 LUFS`, `TP <= -1.0 dBFS`.

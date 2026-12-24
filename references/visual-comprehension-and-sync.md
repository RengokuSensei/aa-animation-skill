# Visual Comprehension, Mute-Test & Clause-Synced Storytelling Law (`v5.7`)

> **Why this document exists (EP02 V3 user critique, 2026-12-24):**
> *"In your made video there is no story animation, sometimes video and audio are out of sync, and in many places the visual cannot make you understand what the audio is describing — in other words, the video is not helping."*

A visually pretty frame that drifts off-beat or shows a generic looping diagram fails as a documentary. Every video must pass **3 concrete tests**: **Sync (`±1.0s`)**, **Story Motion (new causal event every `2–4s`)**, and the **Mute Test (self-explanatory with audio OFF)**.

---

## 1. Root Causes Diagnosed in EP02 V3 (`act01.json` + `ep02_act_engine.html`)

Never repeat these six failure patterns:

| Failure Mode Observed | Exact EP02 V3 Evidence | Permanent Fix |
|---|---|---|
| **Blind proportional `w:` weights cause massive drift** | `build_act_timelines.py` placed `constellations` at `117.6–145.9s` (`02:41–03:10` full ep) instead of `79.2–93.6s` (`02:03–02:18`) — **38–52s late!** | **Ban `w:` weights on voiced stems.** Build `clauses.json` directly from WhisperX / silence troughs (`±1.0s` max error). |
| **Named historical artifacts omitted** | `Henry Draper (1872)` Vega star spectrum plate & `William Wollaston (1802)` were spoken aloud but absent from `act01.json`. | Extract every **proper noun / year / object** from the script into a mandatory checklist before coding; every item gets a dedicated beat within `±1.0s`. |
| **Zero story animation during human scenes** | Fraunhofer `1814` & Kirchhoff/Bunsen `1861` held bare spectrum bars for `22–31s` with zero prism room, flame burner, salt sample, or actors. | Stage every human discovery using `CharRig` (`lib/motion_engine/character/`), literal physical props, and `animate/craft.md` acting rules. |
| **Disconnected diagrams that don't explain *why*** | `bohr`: photon flew past without colliding; electron sine-waved blindly. `fusion`: blue dot slid straight through parabolic barrier with zero repulsion arrows or decay. | Every scientific diagram must animate the **actual cause → effect step** synced to the spoken sentence (hit → jump → dark line notch; wave-decay tunneling → `D + e⁺ + νₑ`). |
| **Fact badge contradicts the drawing** | `constellations` badge read *"Hydra Is Biggest · Orion Faces Scorpius"*, yet **Hydra was never drawn** and no Earth-orbit diagram explained *why* they sit opposite. | **1-to-1 Visual Truth Audit:** every noun/claim in the fact badge or VO sentence MUST visibly exist and move on screen. |
| **Generic looping widgets unrelated to VO** | `doppler` wobbled a bar left/right with zero moving star or compressed/stretched wavefronts. | Show **moving source + wavefront compression (blue) vs stretching (red) → spectral lines shifting right beneath it** simultaneously. |

---

## 2. The Mandatory `clauses.json` Audio-to-Visual Contract

Before writing a single line of animation code for a narrated video, create a **Clause-to-Visual Cue Matrix** locked to real audio timestamps (`scripts/extract_audio_slice.py --whisperx --analyze` or `Kokoro` ONNX word spans):

```json
[
  {
    "id": "a1_01_prism",
    "t0": 0.00, "t1": 14.20,
    "vo_anchor": "1814, Germany... dark workshop... sunlight through glass prism",
    "must_show": ["Fraunhofer actor", "slit beam", "glass prism", "rainbow on wall"],
    "causal_action": "Sunlight enters shutter slit -> bends inside prism -> fans out onto plaster wall",
    "shot_scale": "medium_wide",
    "mute_test": "Viewer sees a man in 1814 bending sunlight into a wall rainbow."
  },
  {
    "id": "a1_02_dark_lines",
    "t0": 14.20, "t1": 28.40,
    "vo_anchor": "570+ fine black lines... Wollaston 1802 vs Fraunhofer full map",
    "must_show": ["zoom to rainbow", "570 dark notches snapping in", "Wollaston 7-line note vs Fraunhofer atlas"],
    "causal_action": "Camera pushes into wall band -> magnifier reveals dark missing slices -> side-by-side count flips 7 -> 570+",
    "shot_scale": "extreme_closeup",
    "mute_test": "Viewer immediately spots the missing black barcodes & compares 1802 vs 1814."
  }
]
```

**Automated Pre-Render Checklist:**
- Every shot spans **`2–12s`** (split any spoken paragraph `> 12s` into progressive visual beats / camera push-ins / new causal states!).
- **Zero unmapped named objects:** run a quick script comparing nouns/years in the script against `must_show[]`.
- **Voice-clock rule (`cth9191/animate` `craft.md`):** start each major visual beat `~0.25–0.3s` after the preceding sentence pause, and drop the visual payoff **inside or right before** the pause where the word lands — never buried mid-sentence 30s later!

---

## 3. Six Visual Comprehension Rules (Synthesized from `animate` + `dynamic-article` + `The-Pelican-Test` + `diagram-design`)

1. **The Mute Test (Non-Negotiable):** Watch the preview contact sheet / workprint **with audio OFF**. Can someone explain the core mechanism or story beat purely from the pictures, arrows, comparisons, and `<= 2`-level labels? If not, **stop and rebuild the metaphor** — do not slap on a subtitle paragraph to hide a weak drawing.
2. **Act Ideas Out Literally:**
   - Don't write *"Every element signs its line"* over a static rainbow. **Pour sodium into a Bunsen flame → watch two bright yellow lines pop out → slide them down so they plug straight into the Sun's two dark `Na D` notches like puzzle keys!**
   - Don't write *"Light = time machine"* over a frozen galaxy JPEG. **Show concentric distance rings (`8 min` Sun, `4.2 yr` Proxima, `13 Gyr` HUDF) peeling back as the camera pulls outward.**
   - Don't write *"Orion faces Scorpius"*. **Show Earth orbiting the Sun: summer night side faces Scorpius, winter night side faces Orion, while giant Hydra snakes across the sky chart.**
3. **One Constant the Eye Can Hold + One Meaningful Change Every `2–4s`:**
   - Keep a stable anchor (character, prism bench, star axis, or scientific diagram spine) while updating one variable/reveal every `2–4s` (`animate/craft.md` dead-beat rule).
4. **Color Means One Thing Across the Entire Scene:**
   - Reserve the hero accent hue strictly for the causal variable being traced (e.g., yellow = `He D₃` mystery line; cyan = blue-shifted / approaching; coral = red-shifted / receding). Never scatter the same color as decorative neon.
5. **Show Both Sides of Every Comparison (`Before → After` / `Wrong → Right`):**
   - E.g. *1925 iron-Sun guess (65% Fe)* physically peeling off to reveal *Payne's 1925 / Russell's 1929 H/He share (92% H atoms)*.
   - Use **`dynamic-article`** (`parkavenue9639/dynamic-article`) layout for scientific papers/historical plates so the highlighted claim phrase lines up dynamically with the diagram node it describes.
6. **Phone-Scale Readability Check (`360px` wide):**
   - Following `cth9191/animate`'s `review/phone.jpg` discipline: inspect a contact sheet scaled down to **~360px width**. Key subjects, expressions, pointers, and labels must still read effortlessly on a phone screen.

---

## 4. Dual IK & Rigging Routing (2D, Three.js & Blender 5.2+)

| Target Engine | Module | Capabilities |
|---|---|---|
| **2D Story Characters (`Canvas 2D`)** | `lib/motion_engine/character/{ik,parts,presets,motions,index}.js` | Analytic 2-bone IK + OpenIK **soft reach** (`softenReach`), `onTwos` 12 fps cel boil, 11 scientist presets, blinks, lip-sync, isolated body parts & props |
| **3D Scenes / Rigs (`Three.js` / Node)** | `lib/motion_engine/openik_3d.js` | MIT port of **`WouterApts/openik-unity`**: `solveTwoBoneIK3D` (pole + rest-bend anti-flip + soft IK), `solveFABRIK3D` (singularity-safe), `solveCCD3D`, `solveMultiFABRIK3D` (branching hub trees), **Hinge** & **elliptical-cone Ball-Socket swing/twist** limits |
| **3D Armatures & Chains (`Blender 5.2+`)** | `lib/blender5/openik_rig.py` | Native `IK` / `LIMIT_LOCATION` / `TRACK_TO` constraints matching OpenIK semantics + pure-Python `solve_fabrik_3d` baked via `anim_curves.ensure_channelbag` |
| **Heavy Rust/WASM 2D/3D Rigging** | `bonedry` (`3d/cad_mesh_bridge.py`) | Pure-Rust SDLS IK, XPBD cloth, swept collision lint, `.anim.svg`/`.spine.json`/`.glb` export |
| **Cloud Neural Motion (Off-laptop CUDA)** | `nv-tlabs/kimodo`, `NVlabs/ProtoMotions`, `NVIDIA/Audio2Face-3D-Training-Framework` | Text/waypoint motion diffusion, physics RL retargeting, audio-driven facial lip-sync |

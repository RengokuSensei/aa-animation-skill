# C++ 3D Styles Playbook (`petergpt/cpp-3d-styles` · MIT · `aa-animation-skill` v6.2)

> **Source audited locally:** `/home/aditya/studio_repos/aa_animation_sources/cpp-3d-styles` (`141 MB`, **MIT License**, `g++ 13.3.0` verified locally!).
> **What it gives us:** **`630` searchable procedural C++ 3D animation style recipes**, **`16` longer reference films** (`sora-in-cpp`, `night-shift`, `twelve-steps-from-the-sea`, `parkour`), offline SQLite index (`styles.py`), **`check_bones.cpp`** rigid-bone drift detector, and battle-tested filmmaking / performance / staging discipline — **100% pure CPU (`g++ -O2`), zero GPU/VRAM/Chromium needed!**

---

## 1. Zero-GPU Style Lookup CLI (`styles.py`)

Run from `/home/aditya/studio_repos/aa_animation_sources/cpp-3d-styles/` (`Python 3.9+`, fully offline):

```bash
# Search by material, light, or motion (leave plot words out!)
python3 styles.py find "orbital shadow moon ice"
python3 styles.py find --scale Cosmic
python3 styles.py find --collection Science
python3 styles.py find --light Chiaroscuro
python3 styles.py find --simple "cutaway"
python3 styles.py facets

# Inspect ONE chosen recipe & extract its editable C++ source
python3 styles.py show 06 --full
python3 styles.py code 06
python3 styles.py extract 06 /tmp/study_06
```

**Do NOT dump the catalogue or viewer into LLM context** — query `find`, inspect **1** recipe (`show`), extract **1** study, adapt its mechanics to the user's story.

### Verified High-Value Studio Style Picks (`Space` / `Cutaway` / `Chiaroscuro`)
| ID | Style | Why It Fits *Architects of the Cosmos* |
|---|---|---|
| **`#06`** | **Orbital backlight** (*Nature · Awe*) | Single shared-sun shadow crossing a rising moon, radial dust ring band (`r=66.54`), and tumbling ejecta — directly useful for **Saturn rings, eclipse geometry, and `DART`/`Dimorphos`**! |
| **`#25`** | **Solar flux filaments** (*Science · Kinetic*) | Colour-coded plasma flow strands pinching and shedding rings; overlapping filaments brighten knots — **coronal loops, magnetic reconnection, solar wind**! |
| **`#40`** | **Thermal survey** (*Science · Kinetic*) | White-heat seam splitting dark crust and throwing cooling fragments — **Io magma, Mars lava tubes, Earth mantle plumes, Hadean crust**! |
| **`#52`** | **Mineral radiography** (*Science · Tense*) | Stress pulse revealing inner geometry through mineral walls — **planetary core cutaways, `Imilac` pallasite, `16 Psyche`**! |
| **`#66`** | **Occultation plate** (*Optics · Eerie*) | Segmented mirror encircling a gravitational lens — **JWST, exoplanet transits, relativistic lensing**! |
| **`#69`** | **Palladium micrograph** (*Science · Awe*) | Silver ridges rolling back to expose cellular pits (**matches Gate-1 B&W chiaroscuro!**) — **regolith, asteroids, surface microscopy**! |
| **`#527`** | **Isometric architectural cutaway** (*Architecture · Playful*) | Open corner revealing two stacked working levels with orthographic lens (`< 2%` creep) & short contact shadows — **pairs directly with `wheresryan22/anatomy`!** |
| **`#583`** | **Vertigo dolly zoom** (*Cinematography · Awe*) | Hero holds constant size while background grows to fill the sky — **cosmic scale reveals (`5 cm` Earth → `17.62 km` Neptune!)**! |
| **`#619`** | **Schematic transit map** (*Graphics · Playful*) | Elevated route crossing over another line at a white interchange node — **orbital resonances (`1:2:4`, `3:1`), Voyager/Clipper trajectories**! |
| **`#503`** | **Wet streets at night** (*Cinematography · Dreamlike*) | Broken specular light columns pulled across dark wet surfaces — **atmospheric night scenes & historical labs**! |

---

## 2. Rigid-Bone Drift Verification (`check_bones.cpp`)

Use `scripts/check_bones.cpp` from the clone to catch bone-stretching bugs in **Three.js (`human_actor_3d.js`, `openik_3d.js`), Blender (`openik_rig.py`), or C++ rigs** before rendering:

```bash
c++ -std=c++17 -O2 /home/aditya/studio_repos/aa_animation_sources/cpp-3d-styles/skills/code-to-video-cpp/scripts/check_bones.cpp -o /tmp/check_bones
/tmp/check_bones --demo          # sanity check: must detect a synthetic 24.67->41.86 mm thumb stretch
/tmp/check_bones 1 < chain.txt   # exit 0 = <=1% drift, 1 = rigid length drift, 2 = invalid input
```

Log one joint chain per file (`time x0 y0 z0 x1 y1 z1 ...` strictly increasing time, including shutter sub-samples). Catching drift mathematically beats eyeballing a broken limb in a 10-minute render.

---

## 3. Eight Distilled Filmmaking Laws (From `direction.md`, `motion.md`, `photography.md`)

1. **Explanation Fixed-Reference Law:** Hold the starting point and landmark fixed while the physical force changes one variable; send the next pulse from the exact same origin so the viewer *sees* the new outcome immediately. Always label exaggerated relief, compressed time, and model uncertainty inside the frame.
2. **Missing-Shot Diagnostic Table:** Only write rows for hard-to-follow beats:
   `Before the shot | Visible/audible evidence | New expectation | First readable instant | What the next shot must preserve`.
   Try to *disprove* the shot from the audience's seat (check lighting/time continuity!).
3. **Reject Flat Screen-Space Cutouts for 3D Characters:** Trace one cheek, elbow, and cuff from the 3D skeleton to the final pixels. If they resolve to flat screen-space shapes stacked in layer order, reject the rig — rebuild true 3D occluded geometry (the exact reason real 3D character meshes beat coded 2D paper dolls!).
4. **Eye-Lead Attention Sequence:** Break simultaneous motion! Example cadence from *Concerto*: eyes glance (`f6`) → head turns (`f16`, `9.7°`) → coat/torso lags (`1°`) → prop/hand arrives last (`f28`).
5. **Contact Signed Distance & Single Owner:** For any hand–prop interaction or two-body transfer, measure signed surface gaps (`dot(padA - p, n) - h`) in the prop's local frame, assign **one** shared contact owner per instant, and test approach → load transfer → release → clearance separately (no passing cables/fingers through knuckles!).
6. **Camera Mirror & Reciprocal Rack-Focus Math:**
   - Mirror eye position: `toEye = 2 * dot(normal, toTarget) * normal - toTarget` (reflect actual surrounding scene, never fake sky!).
   - Perceptually even focus rack: `focus = 1 / lerp(1 / nearFocus, 1 / farFocus, rack)`.
7. **Linear-Light Shutter Sampling + Surface-Anchored Textures:** Sample moving geometry, camera, and lights *together* through the shutter interval and average in **linear light** before applying ACES/display gamma. Anchor hatching/grain/noise to the 3D object surface (not screen space!) unless deliberate cel boil is intended.
8. **Style Control Ablation (`--control`):** Render a paired control clip that removes *one* visual property while keeping the exact same subject and camera. If removing that effect does not change how the viewer reads the beat, drop the effect — keep frames clean and purposeful!

---

## 4. Integration With Existing Studio Lanes

- **Pure-CPU / Low-VRAM / Android Termux Lane:** `g++ -O2` compiles and renders `cpp-3d-styles` studies with zero GPU/CUDA/Chromium overhead (note: native `run.sh` builds target Linux/macOS CLI tools + `ffmpeg`).
- **Hybrid Three.js / Blender Porting:** Use `styles.py show <ID>` for verified math recipes (`Form`, `Surface`, `Light`, `Motion`, `Check frame`), then implement directly in **Three.js + `three_post.js`**, **Blender 5.2+**, or **`g++`** depending on the shot's active engine.
- **Keep Third-Party Exclusions Clean:** MIT License covers `cpp-3d-styles` code, recipes, skill, and original films/frames/scores; never pull third-party reference footage excluded by its README (`OpenAI`/`Apple` original clips).
- **Mandatory Gate-1/2/3 Compliance:** Even when extracting a `cpp-3d-styles` recipe, always ask **Color Mode (Gate 1)** and present **Check-Frame preview stills (Gate 2)** before rendering any full video (Gate 3).

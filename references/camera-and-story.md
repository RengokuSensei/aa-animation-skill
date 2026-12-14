# Camera, Story & Visual Direction (3 Clocks, 6 Layers, Workprint Loop)

Synthesized from `cinematic-skills/shot-director`, `make-the-film`, `lemo-opuscar/DIRECTOR.md`, `cinematic-skills/still-to-film`, `anatomy/references/craft.md`, `anima`, and `teardown`.

---

## 1. The One Principle That Separates Films From Slideshows

**The real physical structure / mechanism IS the explanation.**
Never draw floating labeled rectangles with arrows when an instrument, star cutaway, accretion disk, or planetary dynamo can operate physically in front of the viewer:
- **Truth first:** Collect the real numbers and equations first. Every live readout, gauge, counter, and mechanical/astrophysical part reads from **one shared model** so nothing on screen can contradict the motion.
- **Footage as Light (Blender / WebGL):** When AI/stock texture lacks rock-solid geometry, leave the 3D surface blank matte, let **3D own the silhouette & camera**, and **project the moving clip as animated colored light** through subtle haze.

---

## 2. Three Clocks & Nolan-Style Spatial Staging

Every piece runs on **three explicit clocks**:
1. **Story Time:** Real-world timescale covered (e.g., `170,000-year photon walk` vs `8.3-minute neutrino flight`).
2. **Screen Time:** Exact runtime spent watching each beat.
3. **Rhythm / Tempo Grid:** Measure the music BPM (`extract_audio_slice.py --beats`). One 4/4 bar = `240 / BPM` seconds. Lock cuts to bars/beats and shrink shot duration gently toward emotional/narrative peaks.

### Space Rules
- **Scale needs a ruler:** Place a known reference beside monumental scale (Earth `109.2x` beside the Sun, human silhouette, spacecraft hull).
- **Establish geography first:** Show wide layout (where source, path, and target sit) before cutting tight.
- **Hold screen direction (180-deg rule):** Keep consistent left-to-right / right-to-left motion across connected shots until intentionally reversed.
- **Stage in 3 layers:** Foreground (out-of-focus frame element / dust / silhouette), Midground (hero subject), Background (world / deep space).
- **Light has a physical source:** "Single warm key from the solar core, deep shadow falloff" beats flat ambient light every time.

---

## 3. Six-Layer Shot List & Look-Alike Camera Moves

Every planned shot specifies:
1. **Subject & blocking** (what moves inside the frame so it isn't a parked still)
2. **Shot size** (ECU / CU / MCU / MS / WS / EWS)
3. **Angle & height** (eye, low, high, Dutch, bird's-eye)
4. **Lens & focus** (telephoto compression vs wide depth, rack focus)
5. **Camera move** (sealed: start, end, speed, and what stays fixed)
6. **Pacing & holds** (entry/exit speed + stillness beat before reveal)

### Never Confuse These Pairs
- **Pan vs Truck:** Pan rotates camera on tripod yaw (`left/right`); Truck slides camera horizontally through space (creates true depth parallax).
- **Tilt vs Pedestal:** Tilt pitches up/down; Pedestal lifts/lowers camera vertically.
- **Zoom vs Dolly (Push/Pull):** Zoom changes focal length (flattens perspective, no parallax); Dolly physically moves through space (`depthshot` `pz > 0`, near foreground passes faster than background). Using both in opposite directions = **Dolly Zoom**.
- **POV vs FPV:** POV = grounded character eyes; FPV = weightless drone/probe banking through obstacles (great for diving into a stellar corona or nebula).

---

## 4. Fast Workprint & Adversarial Visual Critique (`Look, Name, Change`)

From `make-the-film` (`SKILL.md`) & `lemo-opuscar`:
1. **Proof your biggest doubt first:** Before building 20 shots, render the single riskiest transition/shader at tiny scale and inspect it.
2. **Ship a workprint early:** Get frame 1 through final frame assembled with narration/music on the **same clock** (`render_seek.py --workprint` `640x360 @ 12fps`). Do not polish shot 1 for hours while shot 12 doesn't exist.
3. **Inspect where films break:**
   - **Frame 0** (the poster/thumbnail — must NEVER be black)
   - **Final frame**
   - **Both sides of every join/cut** (check continuity + scale jumps)
   - **Fastest motion at full 1080p** (verify motion blur / no double edges)
   - **Smallest required text** (mobile 360px phone check)
4. **Actionable notes only:** Name exact timestamp + physical cause (`"s04 @ 12.4s: core label collides with corona halo — shift Y +90px"`), never vague adjectives.

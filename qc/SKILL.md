---
name: aa-animation-qc
description: Quality-gate protocol for aa-animation-skill v6.3 — enforces the 3-Gate Approval Law, Mute-Test, Clause-Sync, 5-min interactive review, `check_bones.cpp`, `ROUNDS.md` 3+ critique rounds, fast-motion burst sheet, 360px phone-scale sheet, temporal, text-reading, Anti-PPT, and broadcast loudness QC.
---

# Quality Gate & Adversarial Inspection Protocol (`v6.3`)

> **LAW 0 — 3-GATE APPROVAL PROTOCOL (ZERO EXCEPTIONS):** (1) Before rendering **any** preview sheet, kit demo, trial image, or video, ask **Normal Full-Color** vs. **B&W Chiaroscuro Ink + 1 Accent Color** (`mono_crimson` / `mono_amber` / `mono_cyan`, `1–5%` spot-accent pixels matching `/mnt/adi/send.recive/ai img style/`). (2) Before running any full video render (`--render final.mp4`), export and show preview stills of every major beat (`--stills` + `style_gallery.py`). (3) Wait for explicit user approval or revision notes before rendering video.

A build script exiting `0` is NEVER proof of a finished film. Every render must clear both **machine probes** and **human visual inspection via `read_file`**.

## 1. Automated Gate Commands (Run in Order)

```bash
# 1. Pre-render HTML layout, subtitle margin, Frame-0 poster & reading hold verification
python3 scripts/render_seek.py scene.html --layout-check

# 2. Keyframe stills + contact sheet before batch render
python3 scripts/render_seek.py scene.html --stills 0,5.0,15.0 --out-dir out/stills
python3 scripts/render_seek.py scene.html --sheet out/contact.png --every 2.0

# 3. Full render checks (flash, motion freezes/chroma, indigo slop, technical probe + true peak)
python3 scripts/flash_check.py out/final.mp4
python3 scripts/motion_audit.py out/final.mp4
python3 scripts/slop_lint.py out/final.mp4 --html scene.html --precut out/precut.png
bash scripts/probe_mp4.sh out/final.mp4 1920x1080 30
```

## 2. Reading-Time Contract (`readcheck` inside `render_seek.py --layout-check`)

Register readable text blocks in `window.LAYOUT` with `{ id, kind: "text", text: "FULL TEXT", x, y, w, h }` **or** expose `window.TEXTS(t)` returning `[{ id, text, x0, y0, x1, y1 }]`:
- Every block must fit completely inside `0..1920` x `0..1080` with zero collisions and clear the subtitle band (`y = 930..1045`).
- Continuous unobstructed visibility must satisfy `hold >= max(1.5, cjk/4.5 + latin/15 + 1.5)` seconds.
- For typewriter reveals, report the **complete string** from frame 1 under `text` so timing accumulates cleanly.

## 3. "Look, Name, Change" Visual Inspection (`make-the-film` Rule)

After rendering stills, contact sheet, and final decoded frames (`ffmpeg -ss ... -i final.mp4 -frames:v 1`), inspect them directly using `read_file`:
1. **Frame 0 & Final Frame:** Legible hero, zero accidental fade-ins from black, crisp hierarchy.
2. **Both Sides of Every Join (`out/precut.png`):** Confirm Vector Law velocity/direction matches or motivated cut clears visual clutter cleanly.
3. **Fastest Motion & Small Text:** Verify legibility on mobile-scaled previews (`>= 32px` labels, `>= 56px` titles).
4. **Mechanical Anti-PPT Check (`bang-motion`):** Run `grep -c 'class="scene"\|<section' scene.html` — `>= 3` faded `<section>` tags indicates a slide deck rather than camera-driven motion. Keep `<= 2` text levels per beat.
5. **3D Geometry Contact Audit (`keep-warm`):** For character/mechanical 3D shots, verify physical contacts (hands/feet/props vs ground/body) numerically per frame so clipping or floating is caught before multi-hour renders.
6. **Root Fix Rule:** Never patch clarity with cheap camera zooms; fix geometry, palette contrast, timing, or font weight directly in code.
7. **Mute-Test, Clause-Sync & Phone-Scale Gate (`v5.7` — [`references/visual-comprehension-and-sync.md`](../references/visual-comprehension-and-sync.md)):**
   - **Mute Test:** Watch the contact sheet / workprint **with audio OFF** — every beat must communicate *what happened, what changed, and WHY* via physical action, arrows, or `Before → After` comparison (never bare looping bars).
   - **Clause-Sync Check:** Verify every spoken proper noun / year / object in the narration lands within **`±1.0s`** of its exact `clauses.json` timestamp (zero hand-guessed `w:` weights!).
   - **Fact-Badge Truth Audit:** Every noun claimed in a fact badge or eyebrow MUST visibly exist and animate on screen.
   - **Phone-Scale Check (`animate` rule):** Scale a contact sheet down to **`360px` wide** (`ffmpeg -vf scale=360:-1`) and verify faces, focal pointers, and key labels still read clearly.
8. **Rig Drift, `ROUNDS.md` & Motion-Burst Gates (`v6.2–v6.3`):**
   - **Rigid-Bone Drift (`check_bones.cpp`):** Run `check_bones` (`1%` shutter tolerance) from [`../references/cpp-3d-styles-playbook.md`](../references/cpp-3d-styles-playbook.md) on every IK/3D character chain before rendering.
   - **3+ Harsh Screenshot Rounds (`ROUNDS.md`):** Write the **3 weakest things** each round ([`../references/material-styles-and-realism.md`](../references/material-styles-and-realism.md)); rebuild anything weak twice!
   - **Fast-Motion Burst Sheet + Style Control (`--control`):** Render every single frame around the fastest move (catches single-frame softbox flashes & clipping!), verify `timeline.py` `assert` invariants, and check final chunks inside [`../templates/review_5min_template.html`](../templates/review_5min_template.html) ([`../references/five-min-template-and-v6-fusion.md`](../references/five-min-template-and-v6-fusion.md))!

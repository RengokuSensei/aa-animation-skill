# Style DNA, Anti-Slop Rules & Palette Cookbook

Synthesized cleanly from `motionmaxxing`, `huashu-art-motion`, `anidoodle`, `mg-styles-15`, and `LottieFiles/motion-design-skill`.

---

## 1. Anti-Slop "Never Ship" Checklist (Gates G0–G5)

1. **Zero Debug / Page Chrome:** Never print `BPM`, `FPS`, `1080p`, `LUFS`, `BT.709`, `TIER`, `Render Samples`, or chapter badges (`01 / INTRO`) onto finished documentary/film frames.
2. **Avoid Generic Indigo-Purple AI Slop:** Never flood >30% of pixels with saturated blue-violet (`Hue 225°–300°, Sat >= 0.30`) unless the user explicitly asks for cyberpunk or ultraviolet nebula emission.
3. **Zero Opening Camera Heartbeat Jitter:** Never pulse zoom (`lz`) or camera shake on beat downbeats during quiet opening establishing shots. Camera push-ins (`0s–6s`) must glide with unbroken monotonic acceleration/deceleration; save rhythmic impacts for actual energy explosions or drops.
4. **Proof Over Claim & Real Cause:** Do not use held `"headline left, card right"` slide-deck templates on dark voids for narrative beats. Show physical processes in motion first.
5. **1 Riser + 1 Impact Rule (`anidoodle` / `sound-sync.md`):** Earn your hits. Do not fire repetitive fake heartbeats every 2 seconds across tranquil sequences; reserve `riser` + `boom`/`impact` for real narrative turning points.
6. **End-Hold Discipline (`G3`):** Keep resolved end frames settled softly within `0.8s–1.8s` with gentle ambient particle drift (`slop_lint.py`).

---

## 2. Calibrated Editorial Palettes (`huashu-art-motion` Standard)

Pick ONE palette per film before coding visuals. Never mix light paper and deep void randomly without motivated spatial travel.

| Theme | Best For | `bg` | `surface` | `ink` | `sub` | `accent` | `accent2` |
|---|---|---|---|---|---|---|---|
| `ink` | Space, physics, serious docs | `#121417` | `#1E2226` | `#F2EFE8` | `#A39E93` | `#F2B33D` | `#5FB3A1` |
| `navy` | Telemetry, oceans, satellites | `#0D1B2A` | `#16293D` | `#EEF3F6` | `#8FA3B3` | `#5CC8E0` | `#F2A93B` |
| `chalk` | Derivations, labs, physics boards | `#23302B` | `#2E3D37` | `#F1EFE6` | `#A9B3AA` | `#F4D35E` | `#E87D5A` |
| `paper` | History, UPSC policy, archives | `#F3EDE2` | `#FBF8F2` | `#1B1A17` | `#6B655B` | `#C8402F` | `#2F5D62` |
| `wood` | Tactile studio, vintage maps | `#EDE3D1` | `#F7F1E6` | `#2B2622` | `#7A6E62` | `#C4552D` | `#3F5B4B` |
| `bauhaus` | Structural geometry, hardware | `#EFE9DD` | `#FFFFFF` | `#111111` | `#555555` | `#D62828` | `#1D4E89` |
| `poster` | High-contrast explainer hooks | `#FFD23F` | `#FFF6D6` | `#111111` | `#4A4433` | `#FF5A36` | `#14213D` |
| `snow` | Medical, clean lab systems | `#E9EEF0` | `#FFFFFF` | `#1F2A30` | `#5E6B72` | `#D9482B` | `#3E7C8C` |

---

## 3. Three Motion Layers & Ink Mediums (`LottieFiles` + `anidoodle`)

Every shot composes three motion layers without boiling:
1. **Primary:** Camera flight or hero subject state transition (`monotonic cubic`, single ease intent).
2. **Secondary:** Tapered ink strokes (`DoodleRig.buildInkStroke`), diagram signal edges (`DiagramKit.drawSignalEdge`), or orbital ripples responding ~1–2 frames after contact.
3. **Ambient:** Seeded dust drift, subtle woodcut/ink hatch shading (`DoodleRig.buildPolyHatch`), or slow paper grain (`StageCore.createPaperCanvas`).

> Rule: Compute pen hatching and ink curves ONCE from `(pts, seed)` inside scene initialization, never using per-frame `Math.random()` inside draw loops.

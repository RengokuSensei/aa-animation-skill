# Motion Grammar & Aesthetic Rules (v2.0)

Synthesized from `motion-skills`, `video-shotcraft`, `hyperframes`, `cinematic-skill`, `motion-design`, `chart-animation`, `pixelfx`, `anatomy`, and `make-the-film`.

---

## 1. Motion Personalities (Pick ONE per film)

| Personality | Use Case | Duration | Signature Easing | Overshoot |
|---|---|---|---|---|
| **Documentary / Editorial** | History, science, maps, explainers | 350–600ms | `cubic-bezier(0.22, 1, 0.36, 1)` | 0–2% |
| **Calm / Cosmic** | Deep space, astrophysics, contemplation | 700–1400ms | `cubic-bezier(0.4, 0, 0.2, 1)` | 0% |
| **Corporate / Data** | Infographics, charts, timelines | 250–400ms | `cubic-bezier(0.2, 0, 0, 1)` | 0–3% |
| **Kinetic / Punchy** | Hooks, countdowns, sharp reveals | 180–300ms | `cubic-bezier(0.16, 1, 0.3, 1)` | 8–15% |

- **Two curves max** per project: one **Enter/Settle** (`ease-out`) and one **Exit** (`ease-in`, `cubic-bezier(0.7, 0, 0.84, 0)`).
- **Camera zoom ALWAYS interpolates in log space** (`StageCore.logZoom(z0, z1, u)`). Linear scale zoom accelerates unevenly and looks broken.
- **Add tiny organic/acting weight:** Apply anticipation pull-back (`10–20%`) before major leaps, and subtle ambient micro-drift so nothing freezes dead (`> 3.0s` still ban).

---

## 2. Three Motion Layers & The 1/3 Rules

Every frame runs up to three layers—never let two layers fight for attention:
1. **Hero (Primary):** The single subject teaching the current line. Fills `60–80%` of usable frame height/width.
2. **Support (Secondary):** Labels, dial readouts, signal traces reacting `40–80ms` after hero.
3. **Texture (Ambient):** Subtle grain, slow parallax, drifting dust (`opacity < 0.15`).

**The 1/3 Rules:**
- **Distance:** No element slides `> 1/3` frame linearly without an arc, scale beat, or opacity cross.
- **Simultaneity:** Keep `<= 1/3` of group items moving at once; stagger siblings by `40–80ms`.

---

## 3. Seven Curated Look Presets (`StageCore.LOOKS`)

Avoid the default cliché of unmotivated dark-navy + glowing purple/cyan on every video. Pick ground and color from the subject:
- `wall` — warm dark cork (`#0c0907`, terracotta accent `#c95c38`) — history, investigation, evidence
- `slate` — cool blue-grey (`#080a0c`, teal accent `#70b2b6`) — geopolitics, institutions
- `charcoal` — neutral black (`#090909`, mustard `#f6ce2e`) — photography-led docs
- `paper` — cream daylight desk (`#dcd8d0`, crimson ink `#a81c18`) — textbook science, math, diagrams
- `studio` — clean light sweep (`#d6d4d0`, rust `#ba5634`) — product & apparatus
- `blueprint` — deep drafting navy (`#0c1e3c`, yellow `#f6ce2e`) — engineering, schematics
- `night` — deep void (`#07090f`, gold `#deb034`) — cosmos, space, trailers

---

## 4. Vector Law Seams & Carriers (Seamless Cuts)

1. **Axis Consistency:** X -> X, Y -> Y, Z -> Z across a cut.
2. **Signed Direction:** Growing exit (`dz/dt > 0`) MUST enter growing (`dz/dt > 0`). Never follow pull-back with grow-in.
3. **Matched Velocity:** Exit accelerating (`power4.in`) -> cut mid-motion (~12% / `230px` travel) -> Entry decelerating (`power4.out`).
4. **Carriers:** Pass a real shared object cleanly across the cut at matched screen coordinates (e.g., star core shrinks to become an H-R Diagram node).
5. **Beat Punch Restraint:** Subtle camera downbeat punch (`StageCore.beatPunch`, `+0.014` scale decaying quickly) after the musical drop; full-screen camera shakes `<= 3` times per entire film.

---

## 5. Typography, Counters & Audio QA Rules

- **Effective Pixel Height (1080p):**
  - Primary titles: **`>= 56px`** (`60px` baseline)
  - Monospace code/terminal blocks: `StageCore.fitMonospacePx(frameW, chars)` = `0.8 * W / (0.6 * chars)` (capped `<= 72px`)
  - Secondary labels/captions: **`>= 32px`**
  - Subtitle safe band (`y = 930..1045` at `1080p`): keep moving hero labels clear!
- **Tabular Counters (`chart-animation`):** Always round *before* `Intl.NumberFormat` and enforce `font-variant-numeric: tabular-nums` (`StageCore.formatCounter`).
- **Frame 0 Is the Poster:** Never open on black; Frame 0 (`t=0.0`) must be a composed, legible frame (`YAVG > 6.0`).
- **Zero Unwanted Flashes:** Verify every frame with `flash_check.py` (no accidental white flashes or luma spikes).
- **Procedural Foley First (`build_sfx.py`):** Tactile real-world foley (`whoosh`, `stamp`, `click`, `impact`, `boom`, `riser`, `shimmer`, `clock`) mixed at `-14 LUFS`, `<= -1.0 dBTP` true peak, zero synthetic game bleeps.

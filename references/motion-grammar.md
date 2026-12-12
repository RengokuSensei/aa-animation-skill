# Motion Grammar & Aesthetic Rules

Synthesized from `motion-skills`, `video-shotcraft`, `hyperframes` (`motion-doctrine`), `anything2explainer`, `MotionExplainer`, and `VIDEO_AGENT_REBOOT.md`.

---

## 1. Motion Personalities (Pick ONE per film)

| Personality | Use Case | Duration | Signature Easing | Overshoot |
|---|---|---|---|---|
| **Documentary / Editorial** | UPSC history, science, maps | 350–600ms | `cubic-bezier(0.22, 1, 0.36, 1)` | 0–2% |
| **Calm / Cosmic** | Deep space, astrophysics, contemplation | 700–1400ms | `cubic-bezier(0.4, 0, 0.2, 1)` | 0% |
| **Corporate / Data** | Infographics, charts, timelines | 250–400ms | `cubic-bezier(0.2, 0, 0, 1)` | 0–3% |
| **Kinetic / Punchy** | Hooks, PYQ countdowns, sharp reveals | 180–300ms | `cubic-bezier(0.16, 1, 0.3, 1)` | 8–15% |

- **Two curves max** per project: one **Enter/Settle** (`ease-out`, fast launch, soft landing) and one **Exit** (`ease-in`, `cubic-bezier(0.7, 0, 0.84, 0)`).
- **Spring Presets** (stiffness `k`, damping `d`):
  - Snappy UI / PYQ badge: `k=300, d=30, mass=1`
  - Default cards / camera: `k=170, d=26, mass=1`
  - Heavy titles / logos: `k=120, d=24, mass=1`

---

## 2. Three Motion Layers & The 1/3 Rules

Every frame runs up to three layers—never let two layers fight for attention:
1. **Hero (Primary):** The single subject teaching the current line. Boldest move, lands on the beat/phrase.
2. **Support (Secondary):** Labels, callout lines, or shadows reacting `40–80ms` after the hero.
3. **Texture (Ambient):** Subtle grain, slow drift, or parallax (`opacity < 0.15`). Never competes.

**The 1/3 Rules:**
- **Distance:** No element travels `> 1/3` of the frame in one unbroken linear slide without a scale/opacity beat or arc.
- **Simultaneity:** With 3+ elements, keep `<= 1/3` in active motion at once. Stagger siblings by `40–80ms` (cap total group reveal at `600–800ms`).

---

## 3. The Vector Law & Carriers (Seamless Cuts)

From `hyperframes/motion-doctrine` — prevents the "disconnected slideshow" look:
1. **Axis:** X stays X, Y stays Y, Z stays Z across a cut.
2. **Signed Direction:** Never mirror direction across a cut. On Z: growing = push forward (`d(scale)/dt > 0`), shrinking = pull back (`d(scale)/dt < 0`). Never follow a receding exit with a grow-from-small entrance.
3. **Matched Speed:** Exit `power4.in` -> cut mid-motion -> Entry `power4.out` (never settle to zero velocity before a continuous cut).
4. **Carriers:** Hand a concrete object across the cut at matched position & velocity (e.g., a planet shrinks into a timeline node; a diagram card docks into the next layout).
5. **Causal Motion:** Chain actions so the cause is visible: trigger -> squash/pulse -> flight -> impact -> settle.

---

## 4. Precedent-Based Aesthetic & Readability Rules

From `video-shotcraft` (`R1–R4`, `Q1–Q11`, `S1`) and `anything2explainer`:

- **R1 (Breathe Hold):** Hold key information/brand wordmarks completely still for `>= 1.0s` (`30f`) after settling. Group animations pause `0.5s` (`15f`) after assembly.
- **R2 (Acceleration = Speed):** Bulk card/item entrances accelerate nonlinearly; linear motion reads as cheap PowerPoint.
- **R3 (Default Slower):** First drafts are almost always too fast. Main hero arcs should be `>= 3.0s`; reading beats need `>= 1.0s` even without VO.
- **R4 (Restrained Beat Hits):** Full-screen camera pumps/shakes `<= 3` times per entire film, separated by `>= 16` beats.
- **Q2 (2–4x Native Rasterization):** In 3D perspective/zoom shots, rasterize UI/text at `2–4x` native size (or CSS `zoom`), never `transform: scale()` up from blurry `1x`.
- **Q4 (Clipped Glints):** Sheen/glint effects at most once on the hero element, strictly clipped inside `border-radius` / `overflow: hidden`.
- **Q5 (Single Hero Opening):** Open with 1 focal hero + 1 complete arc, never a busy multi-card collage.
- **Q11 (Effective Pixel Height at 1080p):**
  - Primary narrative titles/captions: **`>= 56px`** (`60px` tier)
  - Secondary labels/stats/URLs: **`>= 32px`**
  - Subtitle safe band (`y=950–1030` at 1080p): keep clear of moving elements.
- **S1 (Real-World Foley SFX):** Use tactile real-world sounds (camera shutter, paper rustle, mechanical click, deep cinematic impact, subtle whoosh, riser). **Ban** synthetic video-game bleeps/bloops.

# Senior Motion Director Pattern (Movement, Chiaroscuro Light, Camera, Sound)

Adapted from the user's film-director specification and reconciled with `VIDEO_AGENT_REBOOT.md`, `motion-grammar.md`, and `stage_core.js`.

Use this as a mandatory shot-direction checklist for **both** production modes:
- **Mode A — Documentary Master (`16:9`, `1920x1080`, `30fps`):** Driven deterministically by `window.seek(t)` (`render_seek.py` + measured narration stems + offline `-14 LUFS` FFmpeg foley/music mix).
- **Mode B — Standalone Interactive / Shorts (`9:16`, `1080x1920` or `16:9` single self-contained HTML):** Pure HTML+CSS+JS (Canvas/SVG, zero external libraries) with Web Audio API sound synthesis starting on first click/tap and looping cleanly (20–30s).

---

## 1. Movement (Disney's 12 Principles in Code)
- **Zero constant-speed motion:** Every transform, opacity, or camera curve eases in and eases out (`easeOutCubic`, `easeOutPower4`, `nudgeCurve`, or damped spring).
- **Anticipation before big moves:** Add a small pull-back (10–20% opposite travel or slight squash) right before a jump, zoom, or transition burst.
- **Follow-through & overlapping action:** Loose parts (ribbons, robes, particle trails, callout cards, antenna waves, subtitles) settle 1–3 beats (`40–160ms`) *after* the main hero stops.
- **Squash & stretch + living secondary motion:** Apply subtle volume-preserving squash/stretch on fast snaps (`scaleX * scaleY ≈ 1`) and continuous ambient motion (breathing, blinking, drifting dust/stars) so no frame ever freezes (`> 3.0s` static ban).

## 2. Light (Chiaroscuro Hierarchy — Never Light Evenly)
- **One key light + one bright focus point:** The viewer's eye must know instantaneously where to look on frame 1.
- **Shadow falloff & vignette:** Surround the focal hero with soft shadow falloff and an edge vignette (`radial-gradient` darkening outer corners) so contrast stays sculptural.
- **Selective rim light & controlled bloom:** Add a thin warm/accent rim stroke on the lit edge of characters/props and a subtle glow *only* at the brightest focal point. **Never light the entire frame uniformly flat.**

## 3. Camera (Planned Shot Variety)
- **Shot diversity per sequence:** Plan shots before writing code — pair an **opening hero shot**, at least **one close-up** (detail/emotion/equation), and **one wide shot** (cosmic scale/context).
- **Motivated motion & parallax:** Use slow deliberate push-ins, gentle multi-plane drift (foreground dust/out-of-focus props moving faster than distant stars), and clean or Vector-Law-matched cuts. Never hold a dead static frame longer than 3 seconds.

## 4. Sound (Action-Locked Audio)
- **Subordinate ambient bed:** Low atmospheric drone/pad seated quietly beneath narration (or started on first click/tap in standalone HTML Mode B via Web Audio API).
- **Foley for every major beat:**
  - Fast moves & logo transitions $\to$ air/whoosh sweep
  - Heavy landings, stamps, brakes $\to$ soft low-end thud / tactile click
  - Scientific discoveries / eureka moments $\to$ subtle rising tonal shimmer or warm chime
- **Palette discipline:** One consistent dark base + **one** primary accent color per sequence/short (never neon rainbow clutter).
- **Workflow gate:** Always write a short shot list (`shot | duration | camera move | light | sound`) before writing the HTML/animation code.

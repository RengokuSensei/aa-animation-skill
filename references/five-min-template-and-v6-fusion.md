# 5-Minute Chunk Template Law & Combined `aa-animation-skill` v6 Fusion (2026-12-24)

Permanent workflow distilled from forensic audit of `@byizayuh` (`cod_animation.mp4`, `cod_ani2.mp4`), `OLD_V3_ACT01` vs `NEW_THREEJS_ACT01`, `01_act01_MASTERED.mp3` silence scan (`17` pauses in first `60s`!), 25 global skills + 73 cloned repos, and 4-model `freellmapi` consultation (fact-checked locally).

## 1. Mandatory 5-Minute Chunk & Interactive Template Gate (ZERO EXCEPTIONS)

- **NEVER render a full 8–48 minute episode in one shot.**
- Split every episode/act into **`≤ 300s` (`5 min`) chunks** (e.g., `chunk_01a` `0:00–4:11`, `chunk_01b` `4:11–8:03`).
- Every chunk uses a two-level **`timeline_5min.json`**:
  - `macro_world` (`15–35s`): cohesive environment/room/sky dome (**ban `#06070a` empty void** on terrestrial/historical scenes!).
  - `micro_beat` (`2–5s`): concrete camera cut, prop action, curve draw, portrait reveal, or label pop anchored to `trigger_word` + `lead_ms` (`150–250 ms` ahead of spoken noun).
- **Show every chunk first inside `templates/review_5min_template.html`** served via `python3 -m http.server`:
  - Synced chunk MP3/M4A audio + live `window.seek(t)` preview iframe (`Space`, `←/→`, `0.5×/1×/2×`)
  - **Mute Test** toggle (mutes audio + hides narration anchor)
  - Automated 6-gate audit banner (cadence `≤ 5s`, `must_show` coverage, engine tag, non-void backdrop, Mute-Test field, clean chrome)
  - Per-beat **Approve / Needs Fix + note** with `localStorage` autosave + **Export `review_decisions.json`**.
- **Only render MP4 for approved chunks** (`--workers 3`, `crf 21`, BT.709), then inspect `probe_mp4.sh`, `flash_check.py`, `motion_audit.py`, `12`-frame `strip.png` on fastest cut, and `360px` `phone.jpg`.

## 2. Three-Lane Visual Routing (Stop Using One Tool For Everything)

| Narration Content | Engine Lane | Visual Floor |
|---|---|---|
| **Rooms, labs, nature, cosmic objects, orbits** | `Three.js` + `three_post.js` + `human_actor_3d.js` + `three-quarks` | Gradient sky dome or lit room walls, `FogExp2`, foreground bokeh occlusion, practical volumetric beam, beveled PBR props, **zero corner HUD pill walls** |
| **Human storytelling, historical dialogues, platforms** | `CharAI` (`/home/aditya/studio_repos/aa_animation_sources/CharAI/dist/char.esm.js`) | Side-view expressive characters, hair/scarf physics, lip-sync, atmospheric painted sky backdrops |
| **Curves, timelines, quantum ladders, comparisons, NASA plates** | `StageCore` / `DiagramKit` / `dynamic-article` / `depthShot.js` / `shutter` | **Exact math curves** (real Planck, Bohr `n=1..4`, Leavitt P–L, parallax, transit `0.01%` dip) — **never** fake with primitive `BoxGeometry`! |

## 3. Global Skills & Bundled Assets Integrated Into Core

- **Bundled CC0 real SFX library** (prefer over oscillator beeps!): `~/.gemini/config/skills/sound-effects/sfx/{kit,whoosh,impact,pop,riser,tick,click,ambience}/` (`LICENSES.md`).
- **From `motion-design`:** `Space`/`←`/`→` preview controls, closed-form springs, log-space zooms, `strip.png` (12 frames around fast move), `phone.png` (`360px`), adversarial motion+design critic pass.
- **From `YouTube-AI-Motion-Graphics/checks.md`:** "Appear on the word that names it", zero paragraphs on screen, append every user fix as a permanent DO/DON'T rule.
- **From `animate/craft.md`:** `2–4s` change rule, one constant eye anchor, one color = one meaning, silence before payoff.
- **On-demand specialist skills only:** `vox-explainer`, `title-sequence-3d`, `reference-to-motion`, `animated-chart`, `reel-export`, `object-separation`, `3b1b-manim`.

## 4. Hinglish Word-Level Alignment Rule

- **Banned:** guessing timings via `w:` weights or collapsing `17` pauses into `4` giant scenes.
- **Primary (when `.venv-align` installed via `uv`):** `faster-whisper` (`medium` or `large-v3-turbo`, `compute_type="int8"`, `word_timestamps=True`, `initial_prompt` seeded with English astronomy names/years — note: `whisperx` `wav2vec2` Hindi aligner struggles on Roman English code-switching).
- **Zero-GPU fallback:** align script sentences 1-to-1 against `ffmpeg silencedetect=noise=-32dB:d=0.22` troughs (`~3.5s` avg pause spacing), then fine-tune by ear inside `review_5min_template.html`.

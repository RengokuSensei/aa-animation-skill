# Code-Drawn Animated Reels Engine (`video-system` / `toon` + Kokoro Timed TTS)

Installed standalone at `~/work/video-system` (extracted from `video-system-bundle-with-caches.tar.gz`) and integrated directly with `aa-animation-skill` v4.0.

## 1. When to Route Here

Use `video-system` (`~/work/video-system`) whenever the user wants:
- **Vertical `1080x1920 @ 24fps` (40–60s) Code-Drawn Cartoon Shorts / Instagram Reels**: True business/history stories with a twist, bold rounded yellow captions (`#ffe21a` at `0.76–0.84` frame height), Python -> SVG (`rsvg-convert`) -> OpenCV multi-depth stage compositing, zero AI video/image generators.
- **Exact Kokoro Neural Word-Level Narration & Alignment**: Local `kokoro-v1.0.onnx` (`325.5 MB`) + `voices-v1.0.bin` (`28.2 MB`) exposing the ONNX `/encoder/Gather_output_0 -> duration` tensor (`audio/narrate.py`) so `timings.json` locks every word, `wf("word")`, and `EV["id"]` hit frame deterministically without Whisper drift.
- **Physics-Calibrated 2D Thin-Lens Parallax & Whip Transitions**: `toon/toon/stage/lens.py` (`CAM_DIST=1000`, `DOLLY=0.35`, `COC_K=15` — also ported into JS as `StageCore.thinLensParallax`) and `toon/toon/stage/whip.py` (4–6 frame directional `blur_whip` and radial `zoom_whip` straddling cuts).

## 2. Two-Skill Workflow Inside `~/work/video-system`

Always run commands from `~/work/video-system` (using `uv`, never `pip`):

1. **Preflight:**
   ```bash
   cd ~/work/video-system && python3 tools/check_setup.py
   ```
   *(System requirement if `rsvg-convert` is absent on Linux: `sudo apt update && sudo apt install -y librsvg2-bin`.)*
2. **Write & Verify Story (`skills/toon-story/SKILL.md`):**
   - Fact sheet first (`facts_to_verify` + web verification; drop unverified claims).
   - Hook in first `4s` (`<= 12` words, present tense, hard number), `1.5s` median shot pacing, `85–90%` literal noun/verb visualization, leave bottom fifth clear for captions, zero close-up hand-and-arm acting.
   - Generate scaffold & narrate scratch audio:
     ```bash
     python3 tools/new_film.py <slug> --title "..." --line "..."
     cd audio && ./build.sh ../films/<slug> --scratch
     ```
3. **Stage, Parallel Animate, Review Contact Sheets (`skills/toon-film/SKILL.md`):**
   - Follow `STUDIO-BIBLE.md` + `STYLE-GUIDE.md`: push-ins (`1.2–1.6x` constant perceived speed in log zoom) or hard-ease pull-outs, `<= 5%` static shots, 2-frame blink before expression snaps, rim light on backlit/night characters, contact shadows anchored to set surfaces.
   - Never edit shared `toon/toon/core.py`, `stage/`, `draw/`, or `films/pet_rock/` during a production (their hashes act as cache keys).
   - Render & check frames + final upload copy (`crf 20`, `-preset slow`, `yuv420p`, `-14 LUFS`, `+12 dB` voice headroom over music bed):
     ```bash
     cd toon && PYTHONPATH=. uv run python -m toon.stage.render toon.films.<module>.film --workers 4
     ```

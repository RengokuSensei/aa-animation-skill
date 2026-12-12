# UPSC Documentary & Scientific Animation Skill (`upsc-documentary-animation`)

A code-backed, quality-gated production skill and reusable runtime library for creating animated documentary films, illustrated cartoon science explainers, 3D cosmic visualizations, and broadcast-compliant `1920x1080` BT.709 H.264 exports.

Designed for **Google Antigravity / Codex / AI Coding Agents**, synthesizing production patterns and tooling from 14 leading open-source animation and science visualization repositories.

---

## Architecture & Included Engines

| Module / Tool | Purpose |
|---|---|
| [`SKILL.md`](SKILL.md) | 5-Engine Production Router, 5-Stage Quality-Gated Workflow, Anti-Slop Rules |
| [`lib/motion_engine/stage_core.js`](lib/motion_engine/stage_core.js) | Deterministic `mulberry32` PRNG, easing/springs/`nudgeCurve`, Vector Law seam transitions (`cutTheCurveExit/Entry`, `zoomThroughExit/Entry`), automated `claimBox`/`placeFree` layout guards, archival Ken Burns plates, polyline progress |
| [`lib/motion_engine/cartoon_rig.js`](lib/motion_engine/cartoon_rig.js) | Articulated cel-shaded 2D cartoon scientists (blinking, expressions, speech bounce, props), painterly storybook cosmos, chalkboards, inflating cosmic balloons, Holmdel Horn Antenna, flying pigeons, vintage CRT TV |
| [`lib/blender5/scene_core.py`](lib/blender5/scene_core.py) | Blender 5.3+ `BLENDER_EEVEE`, AgX color management, `CompositorNodeTree` bloom, closed-form shader haze, `foreach_set` mesh builder |
| [`lib/blender5/anim_curves.py`](lib/blender5/anim_curves.py) | Fritsch-Carlson `monotone_cubic` splines, 2nd-order damped springs, organic drift, Blender 5.x `channelbag` F-curve baking |
| [`scripts/render_seek.py`](scripts/render_seek.py) | Deterministic `window.seek(t)` Playwright renderer using NVIDIA ANGLE GL offload (SwiftShader fallback), `--layout-check`, `--stills`, `--sheet`, parallel chunked `--workers` export, BT.709 FFmpeg muxing |
| [`scripts/motion_audit.py`](scripts/motion_audit.py) | Automated luminance, frozen-stretch (`>3s`), black-frame, and cut-spike audit |
| [`scripts/bpy_52_lint.py`](scripts/bpy_52_lint.py) | 22-rule Blender 5.2/5.3 AST static API linter |
| [`scripts/extract_audio_slice.py`](scripts/extract_audio_slice.py) | Exact narration stem slicer + FFmpeg silence/pause & Whisper speech timestamp extractor |
| [`scripts/probe_mp4.sh`](scripts/probe_mp4.sh) & [`scripts/contact_sheet.sh`](scripts/contact_sheet.sh) | FFprobe broadcast stream compliance assertions & timestamped QC contact sheets |
| [`scripts/check_upstream_repos.py`](scripts/check_upstream_repos.py) | Weekly upstream watcher querying the 14+ reference repositories for updates |

---

## Weekly Upstream Watchlist & Maintenance

The repository tracks updates across the upstream animation/graphics ecosystem listed in [`references/upstream_watchlist.json`](references/upstream_watchlist.json):

- `iart-ai/motion-skills` · `syklayou-glitch/video-shotcraft` · `Remocn/remocn` · `heygen-com/hyperframes` · `awesomeguy2323/keep-warm`
- `mrdoob/three.js` · `ManimCommunity/manim` · `motion-canvas/motion-canvas` · `AmadeusBio-ai/Molecular_Animation`
- `Vincentwei1021/anything2explainer` · `Daniel-Goatman/MotionExplainer` · `RobLe3/cc-blender-skill` · `OpenSpace/OpenSpace` · `yt-project/yt`

To add a new repository to track: append its `{ "repo": "owner/name", "url": "...", "focus": "..." }` object to `references/upstream_watchlist.json`.  
The GitHub Action [`.github/workflows/weekly-upstream-watch.yml`](.github/workflows/weekly-upstream-watch.yml) automatically checks all watched repos every **Monday at 04:00 UTC (`09:30 AM IST`)** and writes [`UPSTREAM_WATCH_REPORT.md`](UPSTREAM_WATCH_REPORT.md).

You can also trigger a local check anytime:

```bash
python3 scripts/check_upstream_repos.py --write-state --md-report UPSTREAM_WATCH_REPORT.md
```

## Quick Render Pipeline Check

```bash
python3 scripts/render_seek.py scene.html --layout-check
python3 scripts/render_seek.py scene.html --render out/draft.mp4 --audio slice.wav --draft --workers 3
python3 scripts/motion_audit.py out/draft.mp4
bash scripts/probe_mp4.sh out/draft.mp4 960x540 30
```

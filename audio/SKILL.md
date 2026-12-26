---
name: aa-animation-audio
description: Procedural SFX, audio moment detection, Karplus-Strong plucked synthesis, spectral/tonal key matching, loudness balancing, Piper ONNX Android-lite voice, and CC licensing workflow for aa-animation-skill v6.3.
---

# Audio Supervision & Procedural Sound Guide

Measured findings across professional motion films (`earshot/docs/motion-sfx-study.md` & `Clipwing/real-sfx`):

## 1. Empirical Motion-Film Mix Rules

1. **Music or voice leads; SFX stays selective:** Put SFX only on moments that need a viewer's notice (`2–5` signature hits in a music-led short film; cut music for `0.15–0.5s` before the hero reveal and drop back on an impact).
2. **Real Whoosh Physics (`whoosh_sub`):** Swell begins `110–200ms` *before* the cut and straddles it (`±150ms`); spectral energy sits in low warmth (`31–150 Hz` anchor, `-3 to -13 dB/oct` downward tilt, centroid FALLS ~2.3 octaves across the stroke). Avoid hollow hiss!
3. **3-Layer Stutter Risers (`riser_stutter`):** Layer (a) gated air accelerating toward the cut (`24ms -> 20ms`), (b) exponential rising pitch (`2 -> 8 kHz`), and (c) dark sub drone (`50–500 Hz`) — convex/concave ramp terminating *exactly* on frame 0 of the new scene.
4. **Impacts & UI Restraint:** Band-limit SFX so `300 Hz–1 kHz` stays clear for narration/music chords. Short UI ticks/pops hold cleanly and end on a convex gate (`t20 ~16–35 ms`). Reserve tonal stings (`pluck`) for key title resolves or brand endings.
5. **Music Tells the Same Story as Light (`keep-warm`):** Mirror emotional/temperature turns harmonically (e.g., D minor -> D major by shifting one semitone when warmth/insight arrives). Keep voice **at least `+12 dB`** above music/ambience on every spoken word.
6. **Narration Stack Options:**
   - **Local Exact Timing (Default):** `Kokoro-82M` ONNX (`~/work/video-system/audio/narrate.py` — reads millisecond phoneme/word durations directly from `/encoder/Gather_output_0 -> duration`).
   - **Local Voice Cloning Option:** `debpalash/VoiceStudio` (AGPL-3.0 — check license before commercial client delivery) or `ResembleAI/chatterbox` (MIT).
   - **Mobile / Android Lite (`v6.1`):** Single-speaker **`Piper` VITS ONNX (`~60 MB`)** fine-tuned from a consented voice on `Kaggle 30h/wk GPU` / `Colab T4` — see [`references/android-termux-lite.md`](../references/android-termux-lite.md).
   - **External / Hinglish Alignment:** `scripts/extract_audio_slice.py --analyze --beats --whisperx` (feeds exact `clauses.json` & `timeline_5min.json` `trigger_word` sync — see [`five-min-template-and-v6-fusion.md`](../references/five-min-template-and-v6-fusion.md)).
   - **Script & Voice Hygiene:** Zero cloning of copyrighted/deceased narrators without written consent; style mimicry on original/open-source voices only ([`storytelling-and-humanizer-rules.md`](../references/storytelling-and-humanizer-rules.md)).

## 2. Pipeline Commands

```bash
# 0. Exact Neural Word Timings with Local Kokoro ONNX (`~/work/video-system/audio/narrate.py`)
# Generates 48 kHz narration + timings.json directly from ONNX duration tensor (zero alignment drift)
# cd ~/work/video-system/audio && ./build.sh ../films/<slug> --scratch

# 1. Measure external voice pauses, BPM & drops
python3 scripts/extract_audio_slice.py input.mp3 --start 0 --end 40 --out slice.wav --analyze --beats --json-out timing.json

# 2. Find picture motion moments (with chroma detection for pastel/gradient animations!)
python3 audio/moment_finder.py out/draft.mp4 --fine --out out/moments.json

# 3. Synthesize 48 kHz WAV cues (21 types incl. whoosh_sub, riser_stutter, impact_gated, pluck)
python3 scripts/build_sfx.py --list
python3 scripts/build_sfx.py --cues cues.json --out audio/sfx.wav

# 4. Search CC0/CC-BY media & auto-generate CREDITS.md
python3 sourcing/openverse_fetch.py --kind audio --q "ambient drone" --license cc0,pdm --download audio/beds/
```

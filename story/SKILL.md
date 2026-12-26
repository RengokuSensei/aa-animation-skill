---
name: aa-animation-story-director
description: Story-making, fact-checking, anti-cliché ideation, YouTube retention playbook v2, Vox/3b1b/cartoon beat mapping, Missing-Shot Table, dual-axis shot direction, and shortform repurposing module for aa-animation-skill v6.3.
---

# Story, Direction & Anti-PPT Choreography Guide

Read **before** writing any narration script, storyboard, or animation code.

> **Mandatory script prose & retention gate (`v6.2`):** Read [`references/storytelling-and-humanizer-rules.md`](../references/storytelling-and-humanizer-rules.md) before drafting or editing any narration script (covers **But / Therefore** causal chaining, **5 verified YouTube transcript mechanics** from *Because Science*, *GetsetflySCIENCE*, and *Nitish Rajput*, **Dual-Script Hinglish**, **`blader/humanizer` v5.0.2**, and automated lint check `0` hits).
> **Next handoff:** Lock voice & exact timestamps in [`../audio/SKILL.md`](../audio/SKILL.md) → build `≤ 300s` `timeline_5min.json` chunks ([`five-min-template-and-v6-fusion.md`](../references/five-min-template-and-v6-fusion.md)) → check visual readability via [`../qc/SKILL.md`](../qc/SKILL.md) **Mute Test** & [`cpp-3d-styles-playbook.md`](../references/cpp-3d-styles-playbook.md) **Missing-Shot Diagnostic Table**!

## 1. Story & Concept First

| Goal | Pattern Source | Concrete Rule |
|---|---|---|
| **Educational / Math / Science Explainer** | `adithya-s-k/manim_skill` (`manim-composer`) | Research deeply, state the **"aha moment"** and the **common misconception** in one line *before* picking any visuals. |
| **True Story Short (`40–60s` Reels / Shorts)** | `video-system/toon-story` + `laSenu/roblox-in-this-town` | Open in the middle of the strangest true moment (`<= 4s` hook with a hard number, present tense). Run `facts_to_verify` first; drop or soften disputed numbers. Visualize `85–90%` of nouns/verbs literally. |
| **Editorial Collage / Documentary Essay** | `Alisa0808/vox-director` + `CK42BB/vox-explainer-skill` | Pick narrative arc (`how_it_works`, `timeline`, `pas`/`bab`, `man_in_hole`). Split each beat into wide + detail shots. Support 3 input modes: **B-roll** (topic), **A-roll** (talking head), **C-roll** (single anchored product/person photo). |
| **Escape Cliché First Picks** | `mankidev/antialgorithm` | Name the default AI cliché you instinctively reached for (e.g., neon purple cards, stock Ken Burns zoom, "not just X, it's Y") and consciously steer away before drafting. |
| **Longform -> Vertical Shorts Cutdown** | `AgriciDaniel/claude-shorts` | Transcribe with `faster-whisper`/`whisperX`, score standalone hook+payoff segments, snap boundaries cleanly to natural audio silences, render Bold/Bounce/Clean captions inside `9:16` safe margins. |

## 2. Visual Variety & Shot-Sheet Rules

1. **Hybrid Style Bake-Off Gate (`vox-director`):** Never default silently to one house look. Propose 3–4 topic-matched themes, render/generate quick preview frames (code engines or Gemini/Nano Banana), assemble with [`scripts/style_gallery.py`](../scripts/style_gallery.py), and let the user pick by eye.
2. **Two Independent Motion Axes:**
   - `camera_move`: safe (`static`, `push_in`, `pull_out`, `pan`, `tilt`, `parallax`) — bold (`orbit`, `dolly_zoom`, `roll`, `whip`) only when motivated and verified visually. Vary across adjacent shots.
   - `element_motion`: specific to the scene's physics (ink drawing itself, gears meshing, steam drifting, cards settling). One hero flyer occasionally — never a formula every shot.
3. **2D-in-3D & Anime Staging Options:**
   - **2D Characters in 3D World (`mromidev/claude-animated-shorts`):** Flat bean-head/inked 2D character cards placed inside a painted, ink-lined Three.js 3D town/world with soft DoF backgrounds and gliding cameras — huge charm at tiny GPU cost!
   - **HTML Anime Shot Sheet (`blixvip/html-anime`):** Author shot sheets separating *timing*, *camera*, *cel* (on-twos 12 fps), and *render* before coding frames.
4. **Mechanical Anti-PPT Check (`bang-motion`):**
   - Never build `>= 3` faded `<section>` slide cards (check with `grep -c 'class="scene"\|<section' index.html`).
   - Max **2 text hierarchy levels** per beat (one hero number/statement + one short world label).
   - Stagger **3–5 visual elements per scene** locked to spoken phrases, inside one shared world or continuous camera rig.
5. **Director Sign-Off Checklist (6-Layer Shot Table):** Every shot specifies *subject/blocking*, *shot size* (alternate framings, never 3 identical in a row), *angle/height*, *lens/focus* (open sharp on subject!), *camera move*, *sound cue / harmonic note*.
- **Deep Craft Companions:** [`camera-and-story.md`](../references/camera-and-story.md) (shot grammar & pacing) · [`director-pattern.md`](../references/director-pattern.md) (multi-agent director loop) · [`motion-grammar.md`](../references/motion-grammar.md) (curves & choreography).

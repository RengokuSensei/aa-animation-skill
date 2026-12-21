# FreeLLMAPI Consultation Protocol & Curated Model Shortlist (`v5.3`)

Local gateway: `http://127.0.0.1:3001/v1` (`freellmapi.service`, OpenAI-compatible, `354` upstream models).

---

## 1. Mandatory Consultation Rules (NEVER Violate)

1. **Always Seek a Second Opinion — NEVER Take Advice at Face Value:**
   - Before major architecture choices, complex shader/3D builds, or post-mortems, consult `2–3` shortlisted specialists via [`scripts/consult_freellmapi.py`](../scripts/consult_freellmapi.py).
   - **Critical Verification Law:** External model advice is **strictly advisory hypothesis**, never ground truth. You hold local filesystem, GPU, `ffprobe`, Blender, Playwright, and decoded-frame access — **your verified judgment decides.** Verify every API name (`Blender 5.2+`, `Three.js`), physics formula, and composition claim by actually running and inspecting it.
2. **Never Blast All 354 Models:**
   - Querying dozens of models wastes latency and quota. `scripts/consult_freellmapi.py` enforces a hard cap of **`<= 4` models per consultation** (default `3`).
3. **Never Bypass or Hardcode Auth:**
   - Read the unified gateway key strictly from `FREELLMAPI_API_KEY` (generated in the FreeLLMAPI dashboard -> **Keys**). Never print, log, or commit it.

---

## 2. Curated Shortlist by Role (`scripts/consult_freellmapi.py --list-models` resolves live IDs)

Because the 354-model catalog changes as free providers rotate, `consult_freellmapi.py` resolves **one distinct specialist per family** dynamically at runtime:

| Role | What to Ask It | Preferred Model Families (first live match per family) | Max Calls |
|---|---|---|---|
| **`director`** | Catch skipped causal steps in the Process Chain, boring void framing, weak pacing hooks | `claude-opus`, `claude-sonnet`, `gpt-5`, `o3`, `gemini-2.5-pro`, `gemini-3`, `deepseek-r1`, `kimi-k2` | `1–2` |
| **`shader`** | Three.js `InstancedMesh`/particles, `EffectComposer`/`three_post.js`, GLSL curl-noise, Blender 5.2+ geometry nodes | `claude-sonnet`, `qwen3-coder`, `deepseek-v3`, `codestral`, `devstral`, `qwen2.5-coder` | `1–2` |
| **`physics`** | Verify astrophysics/math stages, conserved radii/momentum, `AME2020`, relativistic lensing math | `o3`, `o4`, `deepseek-r1`, `qwq`, `gemini-2.5-pro` | `1` |
| **`critic`** | Independent adversarial critique from a **different model family** to break echo-chamber blind spots | `llama-4`, `mistral-large`, `glm-4`, `kimi-k2` | `1` |

### Quick Usage

```bash
export FREELLMAPI_API_KEY="freellmapi-..."   # from FreeLLMAPI dashboard -> Keys
python3 .agents/skills/aa-animation-skill/scripts/consult_freellmapi.py --list-models
python3 .agents/skills/aa-animation-skill/scripts/consult_freellmapi.py --role director --prompt-file story/process_chain.md
python3 .agents/skills/aa-animation-skill/scripts/consult_freellmapi.py --role shader --prompt "Critique Three.js instanced accretion disk + jet choreography for 4 GB VRAM"
```

> **Note:** If `FREELLMAPI_API_KEY` is not exported in a headless agent session, log the gap honestly, proceed with local evidence, and ask the user to export/provide the key if live consultation is required — never probe internal service databases or `.env` encryption keys.

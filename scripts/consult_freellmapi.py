#!/usr/bin/env python3
"""Sanctioned consultation client for local freellmapi.service (OpenAI-compatible).

Reads FREELLMAPI_API_KEY from environment (never hardcodes secrets).
Designed to keep token & time budgets tight by querying ONLY a curated
2-4 model shortlist per role — NEVER all 354 models at once.

IMPORTANT RULE: Every response printed by this tool is ADVISORY ONLY.
Verify every physics claim, Blender/Three.js API call, and visual suggestion
against local execution and decoded frames before acting.

Usage:
  export FREELLMAPI_API_KEY="..."   # from FreeLLMAPI dashboard -> Keys
  python3 scripts/consult_freellmapi.py --list-models
  python3 scripts/consult_freellmapi.py --role director --prompt-file brief.md
  python3 scripts/consult_freellmapi.py --models "model_a,model_b" --prompt "Audit this process chain..."
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

DEFAULT_URL = os.environ.get("FREELLMAPI_URL", "http://127.0.0.1:3001/v1").rstrip("/")

# Preference patterns (resolved dynamically against the live /v1/models catalog).
ROLE_PREFERENCES: dict[str, tuple[str, ...]] = {
    "director": (
        "claude-opus", "claude-sonnet", "gpt-5", "o3", "gemini-2.5-pro",
        "gemini-3", "deepseek-r1", "kimi-k2",
    ),
    "shader": (
        "claude-sonnet", "qwen3-coder", "deepseek-v3", "codestral",
        "devstral", "qwen2.5-coder", "gpt-5", "gemini-2.5-pro",
    ),
    "physics": (
        "o3", "o4", "deepseek-r1", "qwq", "gemini-2.5-pro", "claude-opus",
    ),
    "critic": (
        "llama-4", "mistral-large", "glm-4", "kimi-k2", "deepseek-r1", "claude-sonnet",
    ),
}

ADVISORY_SYS = (
    "You are an external specialist consultant for a local video/animation studio. "
    "Be brutally concrete and specific. Flag skipped physical processes, empty-void framing, "
    "flat lighting, and wrong engine choices. Keep answer concise (<= 350 words). "
    "Do NOT invent API functions or physics numbers; mark uncertainties explicitly."
)


def _request(url: str, key: str, payload: dict | None = None, timeout: int = 45) -> dict:
    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_models(base_url: str, key: str) -> list[str]:
    res = _request(f"{base_url}/models", key, timeout=15)
    return sorted(m["id"] for m in res.get("data", []) if "id" in m)


def pick_shortlist(models: list[str], role: str, max_n: int = 3) -> list[str]:
    picked: list[str] = []
    prefs = ROLE_PREFERENCES.get(role, ROLE_PREFERENCES["director"])
    low_map = [(m, m.lower()) for m in models]
    for pat in prefs:
        for orig, low in low_map:
            if pat in low and orig not in picked:
                picked.append(orig)
                break
        if len(picked) >= max_n:
            break
    if not picked and models:
        picked = models[:max_n]
    return picked


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", default=DEFAULT_URL)
    ap.add_argument("--list-models", action="store_true", help="Print total catalog size + curated role shortlist")
    ap.add_argument("--role", choices=sorted(ROLE_PREFERENCES), default="director")
    ap.add_argument("--models", help="Comma-separated explicit model IDs (max 4 recommended)")
    ap.add_argument("--max-models", type=int, default=3)
    ap.add_argument("--prompt", help="Short consultation prompt text")
    ap.add_argument("--prompt-file", type=Path, help="Read consultation prompt from file")
    ap.add_argument("--max-tokens", type=int, default=550)
    ap.add_argument("--timeout", type=int, default=60)
    args = ap.parse_args()

    key = os.environ.get("FREELLMAPI_API_KEY", "").strip()
    if not key:
        print(
            "FREELLMAPI_API_KEY is not set in this shell.\n"
            "Export the unified key from your FreeLLMAPI dashboard (Keys page):\n"
            "  export FREELLMAPI_API_KEY=\"freellmapi-...\"\n"
            "Then re-run this script. (Never hardcode or commit the key.)",
            file=sys.stderr,
        )
        return 2

    try:
        catalog = fetch_models(args.url, key)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        print(f"Failed to query {args.url}/models: {exc}", file=sys.stderr)
        return 1

    if args.list_models:
        print(f"Live catalog: {len(catalog)} models at {args.url}")
        for role in ("director", "shader", "physics", "critic"):
            print(f"  [{role}] -> {', '.join(pick_shortlist(catalog, role, max_n=3))}")
        return 0

    prompt = args.prompt or (args.prompt_file.read_text(encoding="utf-8") if args.prompt_file else "")
    if not prompt.strip():
        print("Provide --prompt or --prompt-file (or use --list-models).", file=sys.stderr)
        return 2

    targets = [m.strip() for m in args.models.split(",") if m.strip()] if args.models else pick_shortlist(catalog, args.role, args.max_models)
    if len(targets) > 4:
        print(f"Refusing to fan out to {len(targets)} models (token/time cap = 4).", file=sys.stderr)
        return 2

    print(f"# FreeLLMAPI Consultation (`role={args.role}`, advisory only — verify independently)\n")
    for mid in targets:
        print(f"## Model: `{mid}`")
        try:
            res = _request(
                f"{args.url}/chat/completions",
                key,
                payload={
                    "model": mid,
                    "messages": [
                        {"role": "system", "content": ADVISORY_SYS},
                        {"role": "user", "content": prompt},
                    ],
                    "max_tokens": args.max_tokens,
                    "temperature": 0.3,
                },
                timeout=args.timeout,
            )
            txt = res.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
            print(txt or "(empty response)")
        except Exception as exc:
            print(f"(error: {exc})")
        print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

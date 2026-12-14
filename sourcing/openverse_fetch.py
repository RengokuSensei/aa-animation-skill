#!/usr/bin/env python3
"""Openverse CC-Licensed Image & Audio Client + CREDITS.md Builder.

Queries https://api.openverse.org/v1/ for genuinely open-licensed media
(CC0, PDM, CC-BY, CC-BY-SA), downloads vetted files safely, and writes a
attribution/licence ledger (CREDITS.md) matching real-sound / lemo-opuscar discipline.

Usage:
  python3 openverse_fetch.py --kind images --q "deep space observatory" --license cc0,pdm,by --limit 5
  python3 openverse_fetch.py --kind audio --q "room tone" --license cc0,pdm --download assets/audio/
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

API_BASE = "https://api.openverse.org/v1"
SAFE_LICENSES_DEFAULT = "cc0,pdm,by"
ALLOWED_RE = re.compile(r"^(cc0|pdm|by|by-sa)$", re.I)


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")
    return s[:48] or "asset"


def query_openverse(kind: str, query: str, licenses: str, limit: int) -> list[dict]:
    params = urllib.parse.urlencode({
        "q": query,
        "license": licenses,
        "page_size": max(1, min(limit, 20)),
    })
    url = f"{API_BASE}/{kind}/?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "aa-animation-skill/4.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    results = []
    for item in data.get("results", []):
        lic = str(item.get("license") or "").lower()
        if not ALLOWED_RE.match(lic):
            continue
        results.append({
            "id": item.get("id"),
            "title": item.get("title") or "Untitled",
            "creator": item.get("creator") or "Unknown",
            "license": lic.upper(),
            "license_version": item.get("license_version") or "",
            "url": item.get("url"),
            "foreign_landing_url": item.get("foreign_landing_url"),
            "width": item.get("width"),
            "height": item.get("height"),
            "duration_ms": item.get("duration"),
        })
    return results


def download_and_credit(results: list[dict], out_dir: Path, credits_path: Path | None) -> list[dict]:
    out_dir.mkdir(parents=True, exist_ok=True)
    downloaded = []
    credit_lines = []
    for item in results:
        raw_url = item.get("url")
        if not raw_url:
            continue
        ext = Path(urllib.parse.urlparse(raw_url).path).suffix or ".bin"
        if len(ext) > 6:
            ext = ".bin"
        fname = f"{slugify(item['title'])}_{str(item['id'])[:8]}{ext}"
        dest = out_dir / fname
        req = urllib.request.Request(raw_url, headers={"User-Agent": "aa-animation-skill/4.0"})
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                dest.write_bytes(resp.read())
            item["local_file"] = str(dest)
            downloaded.append(item)
            src_link = item.get("foreign_landing_url") or raw_url
            credit_lines.append(f"- `{fname}` — **{item['title']}** by *{item['creator']}* ({item['license']} {item['license_version']}) — {src_link}\n")
        except Exception as exc:
            item["download_error"] = str(exc)

    if credits_path and credit_lines:
        credits_path.parent.mkdir(parents=True, exist_ok=True)
        existing = credits_path.read_text(encoding="utf-8") if credits_path.exists() else "# Media & Audio Attributions (Openverse)\n\n"
        credits_path.write_text(existing + "".join(credit_lines), encoding="utf-8")
    return downloaded


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--kind", choices=("images", "audio"), default="images")
    ap.add_argument("--q", required=True, help="Search query")
    ap.add_argument("--license", default=SAFE_LICENSES_DEFAULT, help="Comma-separated CC licences (no NC/ND allowed by default)")
    ap.add_argument("--limit", type=int, default=5)
    ap.add_argument("--download", type=Path, default=None, help="Directory to download vetted files into")
    ap.add_argument("--credits", type=Path, default=Path("CREDITS.md"), help="CREDITS.md file to update when downloading")
    args = ap.parse_args()

    results = query_openverse(args.kind, args.q, args.license, args.limit)
    if args.download:
        downloaded = download_and_credit(results, args.download, args.credits)
        print(json.dumps({"count": len(downloaded), "credits": str(args.credits), "files": downloaded}, indent=2))
    else:
        print(json.dumps({"count": len(results), "results": results}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

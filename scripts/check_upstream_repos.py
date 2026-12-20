#!/usr/bin/env python3
"""Check watched upstream animation repositories for new commits/releases.

Uses `gh api` (authenticated) with urllib fallback so weekly checks take
seconds without cloning gigabytes of repository history.
Updates references/upstream_state.json and prints any new commits since last run.
"""
import argparse
import json
import os
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WATCHLIST = ROOT / "references" / "upstream_watchlist.json"
STATE_FILE = ROOT / "references" / "upstream_state.json"


def fetch_commits(repo: str, limit: int = 3):
    cmd = ["gh", "api", f"repos/{repo}/commits?per_page={limit}"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and res.stdout.strip():
        data = json.loads(res.stdout)
        return [
            {
                "sha": item["sha"][:10],
                "date": item["commit"]["author"]["date"],
                "message": item["commit"]["message"].splitlines()[0][:110],
            }
            for item in data
            if isinstance(item, dict) and "sha" in item
        ]
    url = f"https://api.github.com/repos/{repo}/commits?per_page={limit}"
    headers = {"User-Agent": "aa-animation-skill-updater"}
    tok = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if tok:
        headers["Authorization"] = f"Bearer {tok}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=15) as r:
        data = json.loads(r.read().decode("utf-8"))
        return [
            {
                "sha": item["sha"][:10],
                "date": item["commit"]["author"]["date"],
                "message": item["commit"]["message"].splitlines()[0][:110],
            }
            for item in data
        ]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--watchlist", help="Optional custom watchlist JSON path")
    ap.add_argument("--state", help="Optional custom state JSON path")
    ap.add_argument("--write-state", action="store_true", help="Persist latest SHAs to state JSON")
    ap.add_argument("--md-report", help="Optional path to write markdown changelog summary")
    args = ap.parse_args()

    wl_path = Path(args.watchlist) if args.watchlist else WATCHLIST
    st_path = Path(args.state) if args.state else STATE_FILE

    cfg = json.loads(wl_path.read_text(encoding="utf-8"))
    entries = cfg.get("watchlist") or cfg.get("repos") or []
    prev = json.loads(st_path.read_text(encoding="utf-8")) if st_path.exists() else {"repos": {}}
    prev_repos = prev.get("repos", {})

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    new_state = {"last_checked": now_iso, "repos": {}}
    updates = []
    errors = []

    for entry in entries:
        repo = entry["repo"]
        try:
            commits = fetch_commits(repo, limit=3)
            head = commits[0] if commits else None
            old_sha = (prev_repos.get(repo) or {}).get("head_sha")
            changed = bool(head and old_sha and head["sha"] != old_sha)
            is_new = bool(head and not old_sha)
            new_state["repos"][repo] = {
                "head_sha": head["sha"] if head else None,
                "head_date": head["date"] if head else None,
                "head_message": head["message"] if head else None,
                "recent": commits,
            }
            if changed or is_new:
                updates.append((entry, old_sha, commits))
            status = "UPDATED" if changed else ("INITIALIZED" if is_new else "NO_CHANGE")
            print(f"[{status}] {repo}: {head['sha'] if head else 'none'} ({head['date'][:10] if head else ''}) - {head['message'] if head else ''}")
        except Exception as exc:
            errors.append((repo, str(exc)))
            new_state["repos"][repo] = prev_repos.get(repo, {})
            print(f"[ERROR] {repo}: {exc}", file=sys.stderr)

    if args.write_state:
        st_path.parent.mkdir(parents=True, exist_ok=True)
        st_path.write_text(json.dumps(new_state, indent=2) + "\n", encoding="utf-8")

    if args.md_report:
        lines = [f"# Weekly Upstream Skill Watch ({now_iso})", ""]
        for entry, old_sha, commits in updates:
            repo = entry["repo"]
            new_sha = commits[0]["sha"] if commits else "none"
            tag = "init" if not old_sha else f"{old_sha} -> {new_sha}"
            lines.append(f"## {repo} ({tag})")
            lines.append(f"- Focus: {entry['focus']}")
            for c in commits:
                lines.append(f"  - `{c['sha']}` ({c['date'][:10]}): {c['message']}")
            lines.append("")
        if not updates:
            lines.append("No new upstream commits since last weekly check.")
        Path(args.md_report).write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(f"Summary: {len(entries)} repos checked | {len(updates)} updated/initialized | {len(errors)} errors")
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())

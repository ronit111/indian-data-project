"""Decide whether regenerated data differs from git HEAD in more than dates.

The budget pipeline rebuilds its JSON from curated constants on every run and
stamps ``lastUpdated`` (and the provenance ``generated`` / curation
``published`` dates) with today's date. Committing a diff that only moves
those stamps would redeploy the site daily, claim the figures were re-curated,
and reset the freshness monitor, which reads ``lastUpdated``. This script
reports a change only when something other than those stamps differs.

Fail-closed: any file it cannot compare as JSON (new, deleted, non-JSON or
unparseable) counts as a real change, so nothing substantive is ever skipped.

Usage (from repo root; prints ``changed=true`` or ``changed=false``):
    python pipeline/src/common/date_only_diff.py public/data/budget ...
"""

import json
import subprocess
import sys
from pathlib import Path

# Run-date stamps that change on every run even when no figure does.
TOP_LEVEL_STAMPS = {"lastUpdated", "generated"}


def _git(*args: str) -> str:
    return subprocess.run(
        ["git", *args], capture_output=True, text=True, check=True
    ).stdout


def strip_run_dates(obj: object, top: bool = True) -> object:
    """Return a copy of ``obj`` without the run-date stamps.

    Removes top-level ``lastUpdated`` / ``generated`` and the ``published``
    date of provenance ``curation`` steps (which mirrors ``lastUpdated``).
    Every other field, including official document dates, is kept.
    """
    if isinstance(obj, dict):
        out = {}
        for key, value in obj.items():
            if top and key in TOP_LEVEL_STAMPS:
                continue
            if key == "published" and obj.get("kind") == "curation":
                continue
            out[key] = strip_run_dates(value, top=False)
        return out
    if isinstance(obj, list):
        return [strip_run_dates(item, top=False) for item in obj]
    return obj


def substantive_changes(paths: list[str]) -> list[str]:
    """Files under ``paths`` whose change is more than run-date stamps."""
    changed: list[str] = []
    untracked = _git("ls-files", "--others", "--exclude-standard", "--", *paths)
    changed.extend(f"new: {p}" for p in untracked.splitlines() if p)
    diff = _git("diff", "--name-status", "HEAD", "--", *paths)
    for line in diff.splitlines():
        if not line:
            continue
        status, _, path = line.partition("\t")
        if status != "M" or not path.endswith(".json"):
            changed.append(f"{status}: {path}")
            continue
        try:
            old = json.loads(_git("show", f"HEAD:{path}"))
            new = json.loads(Path(path).read_text(encoding="utf-8"))
        except (json.JSONDecodeError, subprocess.CalledProcessError, OSError):
            changed.append(f"unreadable: {path}")
            continue
        if strip_run_dates(old) != strip_run_dates(new):
            changed.append(f"M: {path}")
    return changed


def main() -> int:
    paths = sys.argv[1:]
    if not paths:
        print("usage: date_only_diff.py <data-path> [<data-path> ...]", file=sys.stderr)
        return 2
    changes = substantive_changes(paths)
    for c in changes:
        print(f"  substantive change: {c}", file=sys.stderr)
    if not changes:
        print("  only run-date stamps changed (or nothing): skipping commit", file=sys.stderr)
    print(f"changed={'true' if changes else 'false'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

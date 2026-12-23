#!/usr/bin/env python3
"""Gets a new repository ready for the workflow.

1. Creates or updates the labels in tools/github/labels.json
   (GitHub does not copy labels when a repo is created from a template).
2. Squash-only merges, using the PR title as the commit message, and
   deletes the branch after merging.
3. Turns on private vulnerability reporting (public repos only).

Safe to run again: nothing is duplicated.

Requires: gh auth login

Usage:
    python tools/github/configure_repo.py            # dry run
    python tools/github/configure_repo.py --apply    # apply
"""
import argparse
from urllib.parse import quote

from common import config, current_repo, gh, gh_json

SETTINGS = {
    "allow_squash_merge": True,
    "allow_merge_commit": False,
    "allow_rebase_merge": False,
    "squash_merge_commit_title": "PR_TITLE",
    "squash_merge_commit_message": "PR_BODY",
    "delete_branch_on_merge": True,
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--apply", action="store_true", help="really apply the changes")
    apply = ap.parse_args().apply

    owner, repo = current_repo()
    base = f"repos/{owner}/{repo}"
    info = gh_json("api", base)
    print(f"Target: {owner}/{repo} ({'private' if info['private'] else 'public'})")

    existing = {e["name"]: e for e in gh_json("api", f"{base}/labels?per_page=100")}
    for label in config()["labels"]:
        current = existing.get(label["name"])
        if current is None:
            action = "create"
        elif (current["color"].upper(), current.get("description") or "") != (label["color"], label["description"]):
            action = "update"
        else:
            continue
        print(f"   label {label['name']}: {action}")
        if apply:
            if action == "create":
                gh("api", "-X", "POST", f"{base}/labels", data=label)
            else:
                gh("api", "-X", "PATCH", f"{base}/labels/{quote(label['name'], safe='')}", data=label)

    changes = {k: v for k, v in SETTINGS.items() if info.get(k) != v}
    for k, v in changes.items():
        print(f"   setting {k}: {info.get(k)} -> {v}")
    if apply and changes:
        gh("api", "-X", "PATCH", base, data=changes)

    if not info["private"]:
        print("   private vulnerability reporting: enable")
        if apply:
            gh("api", "-X", "PUT", f"{base}/private-vulnerability-reporting", check=False)

    print("\nDone." if apply else "\nNothing changed. Run again with --apply.")


if __name__ == "__main__":
    main()

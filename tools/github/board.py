#!/usr/bin/env python3
"""Creates (or completes) the repository's kanban board in GitHub Projects.

Columns: Backlog, Ready, In progress, In review,
Blocked and Done columns, plus Module and MoSCoW fields. Column names, the
board title and the label prefixes come from tools/github/labels.json, so the
board is in the project's language. Open issues not yet on the board are added
with their module and priority taken from their labels. Safe to run again.

Requires (once):
    gh auth login
    gh auth refresh -s project

Usage:
    python tools/github/board.py            # dry run
    python tools/github/board.py --apply    # create
"""
import argparse

from common import config, current_repo, gh, gh_json

MOSCOW = ["Must", "Should", "Could"]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--apply", action="store_true", help="really create the board")
    apply = ap.parse_args().apply

    cfg = config()
    board, prefixes = cfg["board"], cfg["prefixes"]
    status = [tuple(s) for s in board["status"]]
    modules = [l["name"][len(prefixes["module"]):] for l in cfg["labels"]
               if l["name"].startswith(prefixes["module"])]
    module_field, priority_field = board["moduleField"], board["priorityField"]

    owner, repo = current_repo()
    title = board["title"].format(repo=repo)
    issues = gh_json("issue", "list", "-R", f"{owner}/{repo}", "--state", "open",
                     "--limit", "500", "--json", "number,title,url,labels")
    print(f"Target: {owner}/{repo} · board «{title}» · {len(issues)} open issues")
    if not apply:
        for i in issues:
            print(f"   #{i['number']} {i['title']}")
        print("\nNothing changed. Run again with --apply.")
        return

    projects = gh_json("project", "list", "--owner", owner, "--format", "json", "--limit", "100")["projects"]
    p = next((x for x in projects if x["title"] == title), None)
    if p is None:
        p = gh_json("project", "create", "--owner", owner, "--title", title, "--format", "json")
        print("   board created")
    num, pid = str(p["number"]), p["id"]
    gh("project", "link", num, "--owner", owner, "--repo", f"{owner}/{repo}", check=False)

    def fields():
        res = gh_json("project", "field-list", num, "--owner", owner, "--format", "json", "--limit", "50")
        return {f["name"]: f for f in res["fields"]}

    f = fields()
    if [o["name"] for o in f["Status"]["options"]] != [s for s, _ in status]:
        # Replacing the options clears values already set; this only happens the first time.
        gh_json("api", "graphql", data={
            "query": "mutation($f:ID!,$o:[ProjectV2SingleSelectFieldOptionInput!]){"
                     "updateProjectV2Field(input:{fieldId:$f,singleSelectOptions:$o}){clientMutationId}}",
            "variables": {"f": f["Status"]["id"],
                          "o": [{"name": n, "color": c, "description": ""} for n, c in status]}})
    for name, options in ((module_field, modules), (priority_field, MOSCOW)):
        if name not in f and options:
            gh("project", "field-create", num, "--owner", owner, "--name", name,
               "--data-type", "SINGLE_SELECT", "--single-select-options", ",".join(options))
    f = fields()

    listed = gh_json("project", "item-list", num, "--owner", owner, "--format", "json", "--limit", "500")
    loaded = {x["content"].get("url") for x in listed["items"]}
    for i in issues:
        if i["url"] in loaded:
            continue
        item = gh_json("project", "item-add", num, "--owner", owner, "--url", i["url"], "--format", "json")["id"]
        labels = [l["name"] for l in i["labels"]]

        def select(field, value):
            opt = next((o["id"] for o in f.get(field, {}).get("options", []) if o["name"] == value), None)
            if opt:
                gh("project", "item-edit", "--id", item, "--project-id", pid, "--field-id", f[field]["id"],
                   "--single-select-option-id", opt)

        select("Status", board["blockedColumn"] if cfg["blockedLabel"] in labels else board["backlog"])
        for l in labels:
            if l.startswith(prefixes["module"]):
                select(module_field, l[len(prefixes["module"]):])
            if l.startswith(prefixes["priority"]):
                select(priority_field, l[len(prefixes["priority"]):].capitalize())
        print(f"   added #{i['number']}")
    print(f"\nDone: https://github.com/users/{owner}/projects/{num}")


if __name__ == "__main__":
    main()

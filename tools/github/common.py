"""Helpers shared by the scripts in tools/github."""
import json
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")


def gh(*args, data=None, check=True):
    cmd = ["gh", *args]
    if data is not None:
        cmd += ["--input", "-"]
    r = subprocess.run(cmd, input=json.dumps(data) if data is not None else None,
                       capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode:
        sys.exit(f"Failed: {' '.join(cmd)}\n{r.stderr}")
    return r


def gh_json(*args, **kw):
    out = gh(*args, **kw).stdout
    return json.loads(out) if out.strip() else None


def current_repo():
    """Owner and name of the repository the script runs in."""
    r = gh_json("repo", "view", "--json", "owner,name")
    return r["owner"]["login"], r["name"]


def config():
    """Labels and board settings, in the project's language (tools/github/labels.json)."""
    return json.loads(Path(__file__).with_name("labels.json").read_text(encoding="utf-8"))

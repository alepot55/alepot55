#!/usr/bin/env python3
"""Turn a GitHub search response into data/figures/upstream.json and landed.json.

Input: the JSON of
  gh api "search/issues?q=author:alepot55+type:pr&per_page=100"
Run:   python3 scripts/figures/upstream.py response.json

PyTorch lands pull requests through its merge bot, which closes them, so the API reports
merged_at as null for every one. The landed ones are listed by hand below, each checked against
the commit the bot pushed to main.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
REPOS = {
    "llvm/llvm-project": "LLVM",
    "triton-lang/triton": "Triton",
    "pytorch/pytorch": "PyTorch",
    "EleutherAI/sparsify": "sparsify",
    "flagos-ai/FlagGems": "FlagGems",
}
PYTORCH_LANDED = {198010, 198325, 198549, 198598, 198601, 198622, 199009}

raw = json.load(open(sys.argv[1]))
rows = []
for p in raw["items"] if isinstance(raw, dict) else raw:
    repo = REPOS.get("/".join(p["repository_url"].split("/")[-2:]))
    if not repo:
        continue
    landed = bool(p["pull_request"].get("merged_at")) or (repo == "PyTorch" and p["number"] in PYTORCH_LANDED)
    state = "open" if p["state"] == "open" else "landed" if landed else "closed"
    rows.append({
        "repo": repo, "n": p["number"], "title": p["title"], "url": p["html_url"],
        "from": p["created_at"][:10], "to": (p["closed_at"] or "")[:10] or None, "state": state,
    })
rows.sort(key=lambda r: (r["from"], r["n"]))
write = lambda name, rs: (ROOT / "data/figures" / name).write_text("[\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=True) for r in rs) + "\n]\n")
write("upstream.json", rows)
# the first screen draws only these, each from the day it was opened, in the order they landed
write("landed.json", sorted(({k: r[k] for k in ("repo", "n", "from", "to")} for r in rows if r["state"] == "landed"), key=lambda r: r["to"]))
for s in ("landed", "open", "closed"):
    print(s, {n: sum(r["repo"] == n and r["state"] == s for r in rows) for n in REPOS.values()},
          sum(r["state"] == s for r in rows))

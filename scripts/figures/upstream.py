#!/usr/bin/env python3
"""Ask GitHub for the pull requests to other projects and write them in data/figures/upstream.json and landed.json,
and in asked.json the day of the answer.

Run:    python3 scripts/figures/upstream.py                          asks through gh, which needs a login or GH_TOKEN
        python3 scripts/figures/upstream.py PULLS COMMITS [FOLDER]   reads two saved answers, and writes in another folder

It prints what changed, as the message of a commit, and nothing if nothing did. If the answer is not whole, or says something
that cannot be, it stops, says why and writes nothing. .github/workflows/patches.yml runs it every week.

PyTorch lands a pull request through its bot, which puts the commit on main and closes the pull request a few seconds later, so
GitHub never calls it merged. The bot adds the label "Merged", but not always: 198010 landed without. So a pull request to
PyTorch has landed if a commit on main carries its number and it was closed right after. When a patch is taken back the bot adds
"Reverted" and opens the pull request again. If it lands a second time there is a second commit.
"""
import datetime, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
REPOS = {
    "llvm/llvm-project": "LLVM",
    "triton-lang/triton": "Triton",
    "pytorch/pytorch": "PyTorch",
    "EleutherAI/sparsify": "sparsify",
    "flagos-ai/FlagGems": "FlagGems",
}
COMPILERS = ("LLVM", "Triton", "PyTorch")  # the ones the first screen and the film of the profile draw
PULLS = "author:alepot55 type:pr " + " ".join(f"repo:{r}" for r in REPOS)
COMMITS = "author:alepot55 repo:pytorch/pytorch"
MANY = 25  # new ones in a week, more than there have ever been
SOON = datetime.timedelta(minutes=10)


def stop(why):
    sys.exit(f"{why}\nNothing was written.")


def ask(what, query):
    run = subprocess.run(["gh", "api", "--paginate", "--slurp", "-X", "GET", f"search/{what}", "-f", f"q={query}", "-f", "per_page=100"], capture_output=True, text=True)
    return json.loads(run.stdout) if run.returncode == 0 else stop(f"GitHub did not answer: {run.stderr.strip()}")


def whole(pages, what):
    """the items of every page, if they are all there"""
    items = [i for page in pages for i in page["items"]]
    if not pages or any(page["incomplete_results"] for page in pages) or len({i["url"] for i in items}) != pages[0]["total_count"]:
        stop(f"GitHub answered with a part of the {what}: {len(items)} of {pages[0]['total_count'] if pages else 'none'}.")
    return items


def when(iso):
    return datetime.datetime.fromisoformat(iso)


def read(pull, landings):
    """a row of upstream.json, and whether the patch was taken back"""
    repo, n = REPOS["/".join(pull["repository_url"].split("/")[-2:])], pull["number"]
    labels, closed = {label["name"] for label in pull["labels"]}, pull["closed_at"]
    landed = bool(pull["pull_request"].get("merged_at"))
    if repo == "PyTorch" and closed:
        landed = n in landings and abs(when(closed) - landings[n]) < SOON
        if not landed and "Reverted" not in labels and (n in landings or "Merged" in labels):
            stop(f"PyTorch {n} has {'a commit on main but was closed at another time' if n in landings else 'the label Merged but no commit on main'}. If it landed today, GitHub may still have to index the commit.")
    state = "open" if pull["state"] == "open" else "landed" if landed else "closed"
    row = {"repo": repo, "n": n, "title": pull["title"], "url": pull["html_url"], "from": pull["created_at"][:10], "to": closed and closed[:10], "state": state}
    return row, "Reverted" in labels


def check(before, now, reverted):
    """what cannot happen in a week"""
    for key, old in before.items():
        name = f"{key[0]} {key[1]}"
        if key not in now:
            stop(f"{name} was in the last answer and is not in this one.")
        if old["state"] == "landed" and now[key]["state"] != "landed" and key not in reverted:
            stop(f"{name} had landed, now it is {now[key]['state']}, and nothing says that it was reverted.")
    if len(now) > len(before) + MANY:
        stop(f"{len(now) - len(before)} pull requests are new. If they are right, raise MANY in scripts/figures/upstream.py for this run.")


def told(before, now):
    """what changed, as the message of a commit: the news in the first line, all of it under that"""
    news = {}
    for key, row in now.items():
        old = before.get(key)
        if row == old:
            continue
        state = {"landed": "landed", "open": "opened", "closed": "closed without landing"}[row["state"]]
        if old and old["state"] == row["state"]:
            state = "changed title or date"
        elif old and row["state"] == "open":
            state = "open again"
        news.setdefault(state, []).append(f"{key[0]} {key[1]}")
    order = ["landed", "open again", "closed without landing", "opened", "changed title or date"]
    lines = [f"{len(news[s])} patch{'es' if len(news[s]) > 1 else ''} {s}: {', '.join(news[s])}" for s in order if s in news]
    return "\n\n".join([lines[0], "\n".join(lines[1:])]).strip() if lines else ""


def write(file, rows):
    file.write_text("[\n" + ",\n".join("  " + json.dumps(r) for r in rows) + "\n]\n")


def main(pulls=None, commits=None, folder=ROOT / "data/figures"):
    pulls, commits = (json.loads(pathlib.Path(f).read_text()) for f in (pulls, commits)) if pulls else (ask("issues", PULLS), ask("commits", COMMITS))
    landings = {}  # the last commit on PyTorch's main that carries each number
    for c in whole(commits, "commits"):
        number = re.search(r"\(#(\d+)\)$", c["commit"]["message"].split("\n")[0])
        if number:
            n, at = int(number[1]), when(c["commit"]["committer"]["date"])
            landings[n] = max(at, landings.get(n, at))
    key = lambda r: (r["repo"], r["n"])
    rows = [read(p, landings) for p in whole(pulls, "pull requests")]
    now = {key(r): r for r, _ in sorted(rows, key=lambda q: (q[0]["from"], q[0]["n"]))}
    file = pathlib.Path(folder) / "upstream.json"
    before = {key(r): r for r in json.loads(file.read_text())}
    check(before, now, {key(r) for r, back in rows if back})
    write(file, now.values())
    landed = sorted((r for r in now.values() if r["state"] == "landed" and r["repo"] in COMPILERS), key=lambda r: r["to"])
    write(file.with_name("landed.json"), [{k: r[k] for k in ("repo", "n", "from", "to")} for r in landed])
    if news := told(before, now):
        file.with_name("asked.json").write_text(json.dumps({"day": f"{datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d}"}) + "\n")
        print(news)


if __name__ == "__main__":
    main(*sys.argv[1:])

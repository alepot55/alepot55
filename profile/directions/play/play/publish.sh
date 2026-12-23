#!/usr/bin/env bash
# Commits the new board and pushes it. If main has moved in the meantime, takes the new main and
# judges the move again on it, three times at most. Called by the workflow after play/move.mjs.
set -euo pipefail
branch=${BRANCH:-main}

[ "$(cat "$RUNNER_TEMP/verdict")" = played ] || exit 0

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
[ -z "${GH_TOKEN:-}" ] || gh auth setup-git

for _ in 1 2 3; do
  git add README.md play
  git commit --quiet --file "$RUNNER_TEMP/commit.txt"
  git push --quiet origin "HEAD:$branch" && exit 0
  git fetch --quiet --depth 1 origin "$branch"
  git reset --quiet --hard FETCH_HEAD
  env -u GH_TOKEN node play/move.mjs
  [ "$(cat "$RUNNER_TEMP/verdict")" = played ] || exit 0
done
echo "main kept moving" >&2
exit 1

#!/usr/bin/env bash
# Stop: if Python files changed, require ruff, mypy and pytest to pass before finishing.
# Avoid loops: if this hook already forced a retry, let it through.
set -uo pipefail

input=$(cat)
[ "$(echo "$input" | jq -r '.stop_hook_active // false')" = "true" ] && exit 0

cd "${CLAUDE_PROJECT_DIR:-$PWD}" || exit 0
[ -f manage.py ] || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0
# --untracked-files=all lists files inside new folders, not just the folder name.
changed=$(git status --porcelain --untracked-files=all)
grep -qE '\.py"?$' <<<"$changed" || exit 0

# uv projects keep their tools inside the project environment, not on PATH.
runner=()
[ -f uv.lock ] && runner=(uv run --frozen)

fail=""
report=""
check() {
  local label=$1 out
  shift
  if ! out=$(${runner[@]+"${runner[@]}"} "$@" 2>&1); then
    fail="$fail $label"
    report="$report"$'\n'"--- $*"$'\n'"$(tail -n 15 <<<"$out")"
  fi
}

# A tool that cannot run counts as a failure: never report success without checking.
check ruff-lint ruff check .
check ruff-format ruff format --check .
check mypy mypy .
check pytest pytest -q -x

if [ -n "$fail" ]; then
  echo "Still failing:$fail. Fix these before finishing." >&2
  echo "$report" >&2
  exit 2
fi
exit 0

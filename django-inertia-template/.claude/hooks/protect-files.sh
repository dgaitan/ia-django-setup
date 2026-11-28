#!/usr/bin/env bash
# PreToolUse: blocks edits to files that must not be changed by hand.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0

case "$file" in
  # The example env file holds no secrets and is meant to be edited.
  .env.example|*/.env.example) exit 0 ;;
  *.env|*.env.*|*/.env|*/.env.*|*/secrets/*|*uv.lock|*bun.lock|*bun.lockb|*package-lock.json|*poetry.lock)
    echo "Blocked: '$file' must not be edited by hand (secrets or lockfile). Use the package manager or ask David to change it." >&2
    exit 2
    ;;
esac
exit 0

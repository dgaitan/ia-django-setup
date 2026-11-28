#!/usr/bin/env bash
# PreToolUse gate for Spec-Driven Development.
#
# Production code under apps/<app>/ can only be edited while the workflow phase is "implement",
# which the /feature workflow sets AFTER the .feature is approved and its test is confirmed red.
# Tests, .feature files, migrations, config, templates and the frontend are never gated.
#
#   phase file : .claude/sdd-phase   (git-ignored; values: spec | red | implement)
#   escape hatch: run Claude Code with SDD_BYPASS=1 (refactors, hotfixes, tooling changes)
set -uo pipefail

[ "${SDD_BYPASS:-}" = "1" ] && exit 0

file=$(jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0

root="${CLAUDE_PROJECT_DIR:-$PWD}"
rel="${file#"$root"/}"

# Only gate Python production code inside apps/.
case "$rel" in
  apps/*/tests/*|apps/*/features/*|apps/*/migrations/*|apps/*/__init__.py|apps/*/apps.py) exit 0 ;;
  apps/*.py|apps/*/*.py|apps/*/*/*.py) ;;
  *) exit 0 ;;
esac

phase=$(cat "$root/.claude/sdd-phase" 2>/dev/null || echo "none")
[ "$phase" = "implement" ] && exit 0

cat >&2 <<EOF
Blocked by the Spec-Driven workflow: '$rel' is production code and the current phase is '$phase'.
Required order: 1) approved .feature  2) confirmed failing test  3) code.
Use /feature <description> to go through it. For a refactor or hotfix with no behaviour change,
ask David to start with SDD_BYPASS=1 or to put 'implement' in .claude/sdd-phase.
EOF
exit 2

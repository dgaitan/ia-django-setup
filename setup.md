# Setup runbook: `/start-django-project`

> **For Claude Code.** David wants you to install the kit on this machine and verify the result. Execute the phases below **in order**. Do not skip verification. Report briefly after each phase.

## What is being installed

| Zip | Goes to | What it is |
|---|---|---|
| `claude-django-inertia-kit.zip` (folder `claude-kit/`) | `~/.claude/skills/start-django-project/` | The `/start-django-project` command and its Bun script |
| `django-inertia-template.zip` (folder `django-inertia-template/`) | `~/.claude/templates/django-inertia/` | Self-contained project template: Django (class-based views) + inertia-django + React/TS/Vite (atomic design) + Tailwind + shadcn/ui, local PostgreSQL, Bun, CI, pytest-bdd, a deployment-only Dockerfile, and its own `.claude/` (rules, agents, hooks, skills, `/feature`) |

Nothing else is installed. Do **not** edit `~/.claude/CLAUDE.md` or `~/.claude/settings.json`.

## Rules for you while running this

- Work step by step and report results. Do not improvise extra changes.
- **No Docker on this machine.** Use Bun, never npm.
- **Never overwrite anything in `~/.claude/`** without David's OK and a backup.
- No `sudo`. If a prerequisite is missing, say how to install it and stop.
- No `git push`, and do not touch any git repository other than temporary copies.
- Never run `dropdb` without David's explicit confirmation of the exact database name.
- Run every bash block as a **single call**.

---

## Phase 0 · Preflight

```bash
set -uo pipefail
ok=1
for c in git jq uv bun psql createdb pg_isready unzip shasum; do
  command -v "$c" >/dev/null 2>&1 && echo "✓ $c" || { echo "✗ $c MISSING"; ok=0; }
done
pg_isready -q -h localhost && echo "✓ PostgreSQL is accepting connections" || { echo "✗ PostgreSQL not reachable (open the PostgreSQL app)"; ok=0; }
bun -e 'const [a,b]=Bun.version.split(".").map(Number); process.exit(a>1||(a===1&&b>=3)?0:1)' && echo "✓ bun >= 1.3" || { echo "✗ bun must be >= 1.3"; ok=0; }
echo "ok=$ok"
```

If anything is marked `✗`, stop and say what to install. Python 3.12+ is also required; `uv` can provide it.

## Phase 1 · Unzip and check for existing installs

Run from the folder that contains both zips.

```bash
set -euo pipefail
WORK=/tmp/django-inertia-setup
rm -rf "$WORK" && mkdir -p "$WORK/kit" "$WORK/tpl"
unzip -q claude-django-inertia-kit.zip -d "$WORK/kit"
unzip -q django-inertia-template.zip -d "$WORK/tpl"
for d in "$HOME/.claude/skills/start-django-project" "$HOME/.claude/templates/django-inertia"; do
  [ -e "$d" ] && echo "EXISTS: $d" || echo "free:   $d"
done
```

If anything `EXISTS`, show how it differs (`diff -r`) and **ask David**. If David agrees, move the old folder to `~/.claude-backup-<timestamp>/` (outside `skills/` and `templates/`).

## Phase 2 · Install

```bash
set -euo pipefail
WORK=/tmp/django-inertia-setup
SKILL="$HOME/.claude/skills/start-django-project"; TPL="$HOME/.claude/templates/django-inertia"
for d in "$SKILL" "$TPL"; do [ ! -e "$d" ] || { echo "Refusing to overwrite $d"; exit 1; }; done
mkdir -p "$SKILL" "$TPL"
cp -a "$WORK/kit/claude-kit/skills/start-django-project/." "$SKILL/"
cp -a "$WORK/tpl/django-inertia-template/." "$TPL/"        # the trailing /. keeps hidden files
chmod +x "$TPL"/.claude/hooks/*.sh
echo "Installed $SKILL and $TPL"
```

## Phase 3 · Verify

### 3a. Files, syntax and checksums

```bash
set -uo pipefail
SKILL="$HOME/.claude/skills/start-django-project"; T="$HOME/.claude/templates/django-inertia"; fail=0
for f in "$SKILL/SKILL.md" "$SKILL/scaffold.ts" "$T/CLAUDE.md" "$T/.claude/settings.json" "$T/.claude/commands/feature.md"; do
  [ -f "$f" ] || { echo "✗ missing $f"; fail=1; }
done
for f in "$T"/.claude/hooks/*.sh; do bash -n "$f" && [ -x "$f" ] && echo "✓ hook $(basename "$f")" || { echo "✗ hook $f"; fail=1; }; done
echo "rules=$(ls "$T"/.claude/rules/*.md | wc -l | tr -d ' ') (expect 6)  agents=$(ls "$T"/.claude/agents/*.md | wc -l | tr -d ' ') (expect 5)  skills=$(ls -d "$T"/.claude/skills/*/ | wc -l | tr -d ' ') (expect 7)"
jq empty "$T/.claude/settings.json" && echo "✓ settings.json valid" || fail=1
(cd "$T/.claude/skills" && shasum -a 256 -c ../third-party-skills.sha256 >/dev/null) && echo "✓ third-party skill checksums" || { echo "✗ third-party skills missing or changed"; fail=1; }
bun build "$SKILL/scaffold.ts" --target=bun >/dev/null && echo "✓ scaffold.ts parses" || fail=1
echo "fail=$fail"
```

### 3b. Guard hooks (simulated input)

```bash
set -uo pipefail
H="$HOME/.claude/templates/django-inertia/.claude/hooks"
run() { printf '{"tool_input":{"file_path":"%s"}}' "$2" | "$H/$1" >/dev/null 2>&1; echo "exit=$? <- $1 $2"; }
echo "# protect-files: expect 2,2,2,0,0"
for f in .env uv.lock frontend/bun.lock .env.example app.py; do run protect-files.sh "/tmp/proj/$f"; done
echo "# sdd-gate: expect 2 (no phase), 0 (tests), 0 (implement), 0 (bypass)"
P=$(mktemp -d); mkdir -p "$P/.claude"; export CLAUDE_PROJECT_DIR="$P"
run sdd-gate.sh "$P/apps/notes/services.py"
run sdd-gate.sh "$P/apps/notes/tests/test_x.py"
echo implement > "$P/.claude/sdd-phase"; run sdd-gate.sh "$P/apps/notes/services.py"
rm -f "$P/.claude/sdd-phase"; SDD_BYPASS=1 run sdd-gate.sh "$P/apps/notes/services.py"
rm -rf "$P"
```

### 3c. Template smoke test (downloads dependencies, leaves no database behind)

pytest creates a temporary `test_di_setup_smoke` database and drops it itself. A warning that `di_setup_smoke` does not exist is expected.

```bash
set -euo pipefail
S=$(mktemp -d)/smoke
cp -a "$HOME/.claude/templates/django-inertia" "$S" && cd "$S"
export DATABASE_URL=postgres://localhost:5432/di_setup_smoke
echo "== backend"; uv sync --frozen >/dev/null
uv run ruff check . && uv run ruff format --check . && uv run mypy . | tail -1
DJANGO_SETTINGS_MODULE=config.settings.test uv run python manage.py makemigrations --check --dry-run | tail -1
uv run pytest 2>&1 | tail -3
echo "== frontend"; cd frontend && bun install --frozen-lockfile >/dev/null
bun run format:check >/dev/null && bun run lint >/dev/null && bun run typecheck >/dev/null && echo "✓ prettier, eslint, tsc"
bun run test 2>&1 | grep -E "Tests " ; bun run build 2>&1 | grep -E "built in"
cd / && rm -rf "$(dirname "$S")" && echo "smoke copy removed"
```

Expected: all green, 43 Python tests (coverage ≥ 80 %) and 11 frontend tests. If something fails, report the exact command and output; do not "fix" the installed template.

## Phase 4 · Report and clean up

Report what was installed, the results of 3a, 3b and 3c, and anything skipped. Then run `rm -rf /tmp/django-inertia-setup` and give David these next steps:

> 1. **Restart Claude Code.**
> 2. Go to a folder that is **not** inside a git repository, for example `mkdir -p ~/dev && cd ~/dev && claude`.
> 3. Run `/start-django-project trial-app`. It creates `~/dev/trial-app` and the local database `trial_app`.
> 4. Open a **new** session: `cd ~/dev/trial-app && claude`. Check `/agents` (5 project agents), `/hooks` (4 hooks), `/skills` (7 project skills) and that `/feature` is offered.

---

## Daily use

| Command | Where | What it does |
|---|---|---|
| `/start-django-project <name>` | Any folder outside a git repository | Creates `./<name>` and its database, and runs every check |
| `/feature <description>` | Inside a created project | Runs the spec-first cycle for one behaviour change |

**The cycle** (two approval gates): `.feature` → **you approve** → failing test → **you approve** → minimal code → refactor → full pipeline → `django-reviewer`.

**Escape hatch:** for refactors or hotfixes with no behaviour change, start with `SDD_BYPASS=1 claude`.

**Updates:** changing the template affects new projects only.

## Troubleshooting

- **`/start-django-project` is not offered:** confirm `~/.claude/skills/start-django-project/SKILL.md` exists and restart Claude Code. It only runs when you type it.
- **The script stopped partway:** it deletes nothing and lists what it left. Fix the cause; before retrying with the same name, remove the folder and, only after confirming the exact name, the database.
- **`/feature`, agents or hooks are missing:** start a new session inside the project folder and check that `.claude/` is there.
- **"Blocked by SDD workflow":** expected until the feature is approved and its test is red.
- **Database errors:** open the PostgreSQL app and check `pg_isready`.

## Uninstall

```bash
rm -rf ~/.claude/skills/start-django-project ~/.claude/templates/django-inertia
```
Existing projects keep working; they do not depend on these folders.

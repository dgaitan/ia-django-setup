# Claude Code kit: Django + Inertia

One global command, `/start-django-project`. Everything else lives inside each project it creates.

| Part | Installed to |
|---|---|
| `skills/start-django-project/` (command and Bun script) | `~/.claude/skills/` |
| `django-inertia-template.zip` (project template, with its own `.claude/`) | `~/.claude/templates/django-inertia/` |

Install both by following `setup.md`. The kit does not change `~/.claude/CLAUDE.md`, `~/.claude/settings.json` or global hooks.

Requirements: `git`, `jq`, `uv`, Bun 1.3+ and the PostgreSQL app running (`createdb`, `psql`, `pg_isready` on the PATH). Docker is not used locally.

## Use
From a folder that is not inside a git repository:
```
/start-django-project my-app
```
Then open a new Claude Code session in `my-app/` and use `/feature <description>`.

Improving the template affects new projects only; existing projects keep their own copy.
No Celery or Redis is included.

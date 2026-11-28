# Django + Inertia + React template

A ready-to-start template: Django 5.2, `inertia-django` 2.x, React 19 + TypeScript, Vite 8, Tailwind 4, shadcn/ui, PostgreSQL, Bun and CI. Docker is used only for deployment.

It includes an example feature (`notes`: login, list, create and delete) that serves as a pattern and keeps the stack tested end to end.

## Getting started
Requirements: `uv`, Bun 1.3+ and the PostgreSQL app running (`createdb`, `dropdb`, `pg_isready` on the PATH). Docker is not used locally.
```bash
createdb project                           # the DATABASE_URL name in .env.example
cp -n .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py createsuperuser
(cd frontend && bun install)
bun run dev                                # Django on :8000 + Vite (HMR) on :5173
```
Open http://localhost:8000.

After the first setup, `bun run dev` from the project root is all you need. It starts both servers in one terminal, prefixes each log line with `django` or `vite`, and Ctrl+C stops both. If one server stops, the other is stopped too. It exits early if the database is unreachable or has unapplied migrations.

## Using it as a project template
Create projects with `/start-django-project <name>` in Claude Code. Its script copies this folder (including `.claude/`), renames it, creates the database and runs every check. Keep `apps/notes` as the example until your first real feature replaces it.

The script expects specific placeholder text. If you change a file it renames, update `scaffold.ts` too; it stops with an error when a placeholder is missing.

## Spec-Driven workflow (with Claude Code)
Each behaviour is first specified in a `.feature` (Gherkin, English) next to its app and verified with `pytest-bdd`; only then is the code written:

```
/feature Users can archive notes
   1. feature-writer → apps/notes/features/archive.feature   ── you approve
   2. bdd-test-engineer → reused/new steps, failing          ── you approve
   3. minimal code until green → refactor → full pipeline
```
- Real examples: `apps/notes/features/notes.feature` and `apps/accounts/features/login.feature`.
- Shared steps: `apps/core/tests/common_steps.py`.
- `test_features_are_bound` fails if a `.feature` has no steps running it.
- The `.claude/hooks/sdd-gate.sh` hook prevents editing code in `apps/` outside the `implement` phase; for refactors or hotfixes, start Claude Code with `SDD_BYPASS=1`.

## Standards
- **Views:** always class-based; `test_views_are_class_based` fails if a route in `apps/` uses a function.
- **Models:** small; reusable queries in `managers.py`.
- **Frontend:** atomic design (`components/{ui,atoms,molecules,organisms}`, `layouts`, `pages`) and at most 300 lines per file; ESLint checks both.
- **DRY:** anything duplicated gets extracted (component, hook, mixin, queryset or util).
- **Language:** everything is written in English.

## Quality
| What | Command |
|---|---|
| Python lint + format | `uv run ruff check . && uv run ruff format --check .` |
| Python types | `uv run mypy .` |
| Python tests (≥ 80%) | `uv run pytest` |
| Frontend | `cd frontend && bun run typecheck && bun run lint && bun run format:check && bun run test` |
| Audit | `uv run pip-audit` · `bun audit` (in `frontend/`) |

CI (GitHub Actions) runs all of the above, checks that no migrations are missing and builds the Docker image.

## Deployment (Azure Container Apps or another container host)
The image is built in CI from the `Dockerfile`; Docker is not needed locally.
Variables required in production: `SECRET_KEY`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `DATABASE_URL`.
Run migrations as a release step, not when each replica starts.
Healthcheck: `GET /healthz/`.

## Design notes
- **CSRF:** the Inertia v3 client uses Laravel's names by default; `main.tsx` configures it with `csrftoken` / `X-CSRFToken`.
- **Static files:** Vite builds to `frontend/dist` (base `/static/`), Django serves it with WhiteNoise and `django-vite` reads `.vite/manifest.json`.
- **Form errors:** `inertia-django` has no mechanism of its own; views re-render the page with `props.errors` (see `InertiaPageMixin` in `apps/core/mixins.py`).
- **User:** uses `django.contrib.auth.models.User`. If you need a custom model, define it before the first migration and change the import in `apps/core/http.py`, services and selectors.

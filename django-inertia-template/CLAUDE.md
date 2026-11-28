# Project

Django + Inertia (inertia-django 2.x, Inertia protocol v3) + React 19 + TypeScript + Vite + Tailwind 4 + shadcn/ui. Local PostgreSQL and Bun; **no Docker locally**.
The example app is `notes` (login + note CRUD); use it as the pattern for new features.

## Commands
```bash
# Everyday development: Django (:8000) + Vite (:5173, HMR) in one terminal; Ctrl+C stops both
bun run dev                              # from the project root (scripts/dev.ts)

# Database (PostgreSQL app running)
pg_isready
createdb project                         # once; `dropdb` only with David's explicit confirmation

# Backend
uv sync                                  # install dependencies
uv run python manage.py migrate
uv run python manage.py runserver        # http://localhost:8000  (settings: config.settings.dev)
uv run ruff check . && uv run ruff format --check .
uv run mypy .
uv run pytest                            # minimum coverage 80% (fails if it drops)

# Frontend (to run one server alone, use `runserver` above or `bun run dev` inside frontend/)
cd frontend && bun install
bun run dev                              # Vite on :5173 with HMR (django-vite dev_mode)
bun run typecheck && bun run lint && bun run format:check && bun run test   # `bun run test` (Vitest), not `bun test`
bun run build                            # generates frontend/dist with .vite/manifest.json

# Everything together before calling something done
uv run ruff check . && uv run ruff format --check . && uv run mypy . && uv run pytest \
  && (cd frontend && bun run typecheck && bun run lint && bun run format:check && bun run test && bun run build)
```

## Architecture
- `config/settings/{base,dev,prod,test}.py`: secrets only from the environment. `prod` requires `SECRET_KEY`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`.
- `apps/<feature>/`: `models.py` (no long methods), `managers.py` (querysets), `services.py` (writes), `selectors.py` (reads), `views.py` (class-based, thin), `forms.py` (format validation), `exceptions.py`, `tests/`.
- `apps/core/`: `InertiaPageMixin` (page and error rendering), shared data middleware (`auth.user`), `form_errors()`, `authenticated_user()`, `DomainError`.
- `frontend/src/pages/<Component>.tsx` must match the string in `render(request, "<Component>")`.
- Atomic design: `components/ui` (shadcn) and `components/atoms` → `components/molecules` → `components/organisms` → `layouts` → `pages`. Never import from a higher level; atoms and molecules do not use `useForm`, `usePage` or `router`.
- Page prop types in `frontend/src/types/pages.ts`; shared props typed in `types/inertia.d.ts`.
- Validation errors: the view re-renders the same page with `render_page(request, errors=...)`, which sends `props["errors"]` (`{field: message}`, `__all__` for general ones). In React: `form.errors.field` and `nonFieldError(form.errors)`.

## Workflow: Spec-Driven Development (mandatory)
`/feature <description>` runs the cycle: **`.feature` (English, `apps/<app>/features/`) → approval → find/write steps and watch them fail → approval → minimal code → full pipeline**.
Details in `.claude/rules/sdd-workflow.md`, the `spec-driven-feature` skill and the `feature-writer` / `bdd-test-engineer` agents.
- `.feature` files run with `pytest-bdd`; global steps live in `apps/core/tests/common_steps.py` and per-app steps in `apps/<app>/tests/conftest.py` (reuse them before writing new ones); each `test_<x>_feature.py` only binds with `scenarios(...)`.
- A hook (`.claude/hooks/sdd-gate.sh`) blocks editing production code in `apps/` until the `implement` phase. Refactors/hotfixes with no behaviour change: start with `SDD_BYPASS=1`.
- Anything not visible to the user (405, query counts, types) goes in regular pytest tests, not in a `.feature`.

## Rules
- **Class-based views only** (`View` + `LoginRequiredMixin`); a test enforces it.
- DRY on backend and frontend: search before creating; duplicated JSX becomes a component.
- No `.ts`/`.tsx` file in `frontend/src` exceeds 300 lines (except `components/ui/`); refactor by responsibility.
- Python/Django is an approved exception to the TypeScript preference; the frontend uses Bun, never npm.
- No business logic in views; business rules live in services that raise domain exceptions.
- Every queryset over user data filters by owner (IDOR); props use an allowlist of fields.
- Every behaviour change starts with a `.feature` and its failing test (see the SDD workflow); frontend code with logic gets a Vitest test. Do not lower coverage or mypy thresholds.
- Write everything in English: documentation, code, comments and UI text.
- Do not hand-edit `.env*`, lockfiles or already-applied migrations.
- Add a shadcn component: `cd frontend && bunx shadcn@latest add <name>`.

## Claude setup
This project is self-contained: its rules, agents, hooks, skills and `/feature` live in `.claude/`.
- Coding rules: `.claude/rules/` (backend, frontend, security, testing, workflow, third-party skills).
- Before calling a feature done, run `django-reviewer`; also run `security-auditor` when auth, permissions or exposed data change. `test-writer` fills coverage gaps.
- Hooks protect `.env*` and lockfiles, format edited files, gate production code on the workflow phase and run the Python checks before finishing.

## Working principles
- JavaScript always uses Bun (`bun`, `bunx`), never `npm` or `npx`.
- No local Docker, no `docker-compose.yml` and no SQLite. `dropdb` destroys data: ask for confirmation every time, naming the exact database.
- Celery and Redis are not included. Ask before adding them; if Redis is needed, use a local install.
- Follow existing patterns before creating new ones. Prefer small, reviewable changes and briefly explain non-obvious decisions.
- If a request contradicts these rules, point it out instead of silently ignoring it.

## Deployment
Multi-stage Docker (`Dockerfile`) for Azure Container Apps. Migrations as a release step:
`python manage.py migrate --noinput` with `DJANGO_SETTINGS_MODULE=config.settings.prod` and the variables from `.env.example`.
Healthcheck at `/healthz/`.

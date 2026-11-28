---
description: Testing standards (pytest and frontend)
paths:
  - "**/tests/**"
  - "**/test_*.py"
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Testing

- Minimum coverage **80%** (`--cov-fail-under=80`). Do not lower the threshold to make CI pass.
- `pytest` + `pytest-django`; use fixtures and `factory_boy` instead of repeatedly creating data by hand.
- User-visible behaviour is specified in a `.feature` (pytest-bdd) **before** the code is written; regular pytest tests cover the technical side (services, selectors, 405, query counts).
- Steps: global ones in `apps/core/tests/common_steps.py`, per-app ones in `apps/<app>/tests/conftest.py`; the `test_<x>_feature.py` module only binds with `scenarios(...)`. Never `import *` between test modules.
- Pyramid: many service/selector tests, some view tests (Inertia response: component + props), few end-to-end tests.
- Every bug fix first adds a test that reproduces the bug.
- Tests do not depend on execution order or the external network; mock third-party services at the boundary.
- Descriptive names: `test_<what>_<condition>_<result>`.
- Verify Inertia responses with `response.json()["component"]` and `["props"]` (`X-Inertia` header).
- Frontend: Vitest + Testing Library for components with logic; do not test styles.
- Before calling a task done: `ruff check . && ruff format --check . && mypy . && pytest`.

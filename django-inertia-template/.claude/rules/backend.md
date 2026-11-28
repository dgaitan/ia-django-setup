---
description: Django backend architecture and standards
paths:
  - "**/*.py"
---

# Backend (Django)

## Structure per app
```
apps/<feature>/
  models.py      # fields, constraints and simple invariants; short methods
  managers.py    # custom Manager/QuerySet classes
  services.py    # writes and use cases (@transaction.atomic when needed)
  selectors.py   # reads / complex queries (select_related, prefetch_related)
  views.py       # class-based, thin: validate input, call service/selector, render Inertia
  forms.py       # format/input validation (or serializers if there is an API)
  exceptions.py  # own domain errors
  tests/
```

## Views: always class-based
- **Function-based views are forbidden**, including one-liners (healthcheck) and DRF ones (`@api_view`).
- With Inertia, inherit from `django.views.View` and define one method per HTTP verb (`get`, `post`, `delete`). An undefined verb returns 405 on its own, without `require_POST`.
- Protect views with `LoginRequiredMixin` (first in the inheritance list), not with decorators.
- Anything repeated across views (common props, re-rendering with errors) goes into a mixin or base class.
- In `urls.py`: `MyView.as_view()`.

```python
class NoteCreateView(LoginRequiredMixin, View):
    def post(self, request: HttpRequest) -> HttpResponse:
        ...  # form -> service -> redirect, or re-render with errors
```

## Models and managers
- A model declares fields, `Meta`, constraints and short methods about its own instance (`__str__`, simple derived properties). Guideline: a method longer than ~10 lines is a sign to move it.
- Reusable filters, annotations and queries: methods on a custom `QuerySet` in `managers.py`, exposed with `objects = MyQuerySet.as_manager()` (or a `Manager` if needed).
- Division of work: the **manager/queryset** defines composable query pieces; the **selector** combines them for a use case (including the per-user filter); the **service** performs writes and business rules.
- No side effects (emails, external APIs) in `save()` or in managers: they belong in services.

## DRY
- Before writing, look for an equivalent service, selector, queryset, mixin or util and reuse it.
- If the same logic appears a second time, extract it. Code shared between apps lives in `apps/core/`.
- A business rule or constant (limits, states, messages) is defined in a single place.

## Local database
- Local PostgreSQL, with no Docker or SQLite. `DATABASE_URL=postgres://localhost:5432/<db_name>`.
- Database name: the project slug with `_` instead of `-`.
- Create it with `createdb <db_name>`. Run `dropdb <db_name>` only with explicit confirmation, and only for this project's database.
- Tests use the `test_<db_name>` database, which pytest-django creates and removes on its own.

## Rules
- Views contain **no** business logic or complex queries.
- Format validation goes in forms; business rules go in services (which raise domain exceptions).
- Services receive explicit, typed arguments, not `request`.
- Every multi-write operation uses `transaction.atomic`.
- Avoid N+1: use `select_related`/`prefetch_related` and verify with tests (`django_assert_num_queries`).
- Inertia props: only what the frontend needs; never expose full models or sensitive fields.
- Type hints are mandatory on public functions; `mypy` must pass with no new `ignore` comments.
- Structured logging with `logging.getLogger(__name__)`; no `print`.
- Settings are split into `base.py`, `dev.py`, `prod.py`; secrets come only from environment variables.
- Avoid long `if/elif` chains: use polymorphism, dispatch dictionaries or strategies.

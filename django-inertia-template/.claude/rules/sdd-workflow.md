# Spec-Driven Development (mandatory)

Every **behaviour** change follows this order. There are no shortcuts, even if the change seems small.

1. **`.feature` first.** Describe the behaviour in Gherkin (English) in `apps/<app>/features/<name>.feature`.
   **Stop and wait for David's approval** before continuing.
2. **Find or write the test.** Look for existing steps (`apps/core/tests/common_steps.py` and `apps/<app>/tests/conftest.py`) and reuse them.
   Write only the missing steps in `apps/<app>/tests/conftest.py`, and bind the feature in `apps/<app>/tests/test_<name>_feature.py` with `scenarios("../features/<name>.feature")`.
   Run it and **confirm that it fails for the right reason** (the functionality is missing, not an import or step error).
   **Stop and show David the failure** before continuing.
3. **Write the minimal code** to turn it green: model (plus a manager if needed) → service → selector → class-based view → components (atomic design); architecture from `backend.md` and `frontend.md`.
4. **Refactor while green** and run the whole pipeline (ruff, mypy, pytest, and the frontend if it was touched).

## .feature style
- Declarative, in business language: *what* the user sees or achieves, not clicks, internal URLs or SQL.
- One behaviour per scenario; titles that read as a requirement sentence.
- `Background` only for preconditions shared by **all** scenarios.
- Concrete, minimal data; use no more steps than necessary.
- Reuse the existing step vocabulary before inventing new phrases.
- Anything that is not visible behaviour (405, query counts, types) goes in regular pytest tests, not in a `.feature`.

## Phases and hook
The `sdd-gate.sh` hook blocks editing production code in `apps/` except in the `implement` phase.
The `.claude/sdd-phase` file is managed by the `/feature` workflow: `spec` → `red` → `implement`.
Refactors and hotfixes with no behaviour change: David starts with `SDD_BYPASS=1`.

## Rules
- Never modify a `.feature` or a test so that broken code passes; if the requirement changed, go back to step 1.
- A `.feature` with no steps running it is an unverified specification: `test_features_are_bound` detects it.
- When you finish, leave `.claude/sdd-phase` at `none` (`echo none > .claude/sdd-phase`).

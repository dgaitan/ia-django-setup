---
name: spec-driven-feature
description: "Implement or change behaviour with Spec-Driven Development: first the .feature (Gherkin), then find or write the test and watch it fail, and finally the code. Use it for any new feature, behaviour change or bug with observable behaviour."
---

# Spec-Driven Feature

A cycle with two approval gates. Phases are stored in `.claude/sdd-phase` (`spec` → `red` → `implement` → `none`), which the `sdd-gate.sh` hook uses to block production code before its time.

## Step 0. Understand
Read `CLAUDE.md` and `.claude/rules/sdd-workflow.md`. If the request is ambiguous, ask **one** concrete question before writing. If it is a refactor or a hotfix with no behaviour change, say so and suggest `SDD_BYPASS=1` instead of forcing the cycle.

## Step 1. The .feature  → GATE 1
1. `echo spec > .claude/sdd-phase`
2. Delegate to the `feature-writer` agent (or do it yourself following its guide): file at `apps/<app>/features/<name>.feature`, English, declarative.
3. Show David the feature with the scenarios summarized and the open questions.
4. **STOP.** Do not continue without explicit approval. If changes are requested, edit the feature and present it again.
A bug with observable behaviour starts the same way: with a scenario that describes it.

## Step 2. Find or write the test  → GATE 2
1. Delegate to the `bdd-test-engineer` agent: reuse steps from `common_steps.py` and `apps/<app>/tests/conftest.py`; write only the missing ones there, and bind the feature in `apps/<app>/tests/test_<name>_feature.py` (`scenarios(...)`).
2. Run the feature and verify the **right failure**: it fails because functionality is missing, not because of undefined steps, imports or fixtures.
3. If any scenario passes without new code, report it: either the behaviour already existed or the scenario proves nothing.
4. `echo red > .claude/sdd-phase`. Show David the reuse table and the failure, and **STOP** for approval.

## Step 3. Minimal code
1. `echo implement > .claude/sdd-phase`
2. Implement just enough to turn it green, respecting `backend.md`/`frontend.md`/`security.md`: model + migration (queries in `managers.py`) → service (writes, `DomainError`) → selector (filtered by owner) → thin class-based view → components (atomic design, reuse before creating), React page and types if relevant.
3. Run the feature after each layer. Do not add behaviour that no scenario asks for; if you think it is needed, go back to Step 1.
4. If the frontend changes, add Vitest tests for components with logic.

## Step 4. Refactor and wrap up
1. Refactor while green.
2. Full pipeline: `ruff check`, `ruff format --check`, `mypy`, `pytest` (≥ 80%), and if you touched the frontend `typecheck`, `lint`, `format:check`, `test`, `build`.
3. Invoke `django-reviewer`, plus `security-auditor` if auth, permissions or exposed data were involved; fix anything blocking (going back to step 1 if it means changing behaviour).
4. `echo none > .claude/sdd-phase`.
5. Summarize for David: the feature, passing scenarios, files touched and what is pending.

## Forbidden
- Writing production code before Gate 2.
- Editing a `.feature` or a test so that incorrect code passes.
- Accepting a scenario without having seen it fail first.

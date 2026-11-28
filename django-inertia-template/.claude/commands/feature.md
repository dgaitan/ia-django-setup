---
description: Implement a feature with Spec-Driven Development (.feature → failing test → code)
argument-hint: <description of the desired behaviour>
---

Implement this feature, strictly following the workflow in `.claude/rules/sdd-workflow.md`:

**$ARGUMENTS**

Use the `spec-driven-feature` skill if it is available; otherwise, follow this cycle:

1. `echo spec > .claude/sdd-phase`. Write the `.feature` (using the `feature-writer` agent). **Stop** and ask me for approval.
2. Once the feature is approved: use the `bdd-test-engineer` agent to find reusable steps and write the missing ones. Run pytest, confirm that it **fails for the right reason**, `echo red > .claude/sdd-phase`, show me the failure and **stop** for my approval.
3. After my approval: `echo implement > .claude/sdd-phase`, write the minimal code (models/managers → services → selectors → class-based views, and atomic design components if relevant) until green.
4. Refactor, run the whole pipeline from `CLAUDE.md`, run `django-reviewer`, and finish with `echo none > .claude/sdd-phase`.

Do not move from one step to the next without my approval at steps 1 and 2.

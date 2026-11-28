---
name: start-django-project
description: Creates a new self-contained Django + Inertia + React project from the template, with its Claude rules, agents, hooks, skills and the /feature workflow, in a new folder with a local PostgreSQL database.
argument-hint: <project-name>
disable-model-invocation: true
---

# Start a Django + Inertia project

Project name: `$ARGUMENTS`

1. If the name above is empty, ask for it and stop until David answers. Do not ask anything else:
   the stack is fixed, and the template has **no Celery or Redis**.
2. From the current working directory, run the script with the name as a single quoted argument:
   ```bash
   bun "${CLAUDE_SKILL_DIR}/scaffold.ts" "<project-name>"
   ```
   It creates `./<project-name>`, renames it, creates the local database, installs dependencies and runs every check.
3. If it fails, report the failing step, its output and what the script says was left in place. Then stop.
   Do not scaffold by hand, edit the template, lower a threshold, or delete the folder.
   Never run `dropdb` without David's explicit confirmation of the exact database name.
4. If it succeeds, report the folder and database, and tell David to open a **new** Claude Code session in the
   project folder, then use `/feature <description>`. Do not start building features in this session:
   the project's rules, agents and hooks may not be loaded here.

# Third-party skills

These skills in `.claude/skills/` are general references written by third parties:
`accessibility`, `bun`, `composition-patterns`, `frontend-design`, `vite`, `vitest`.

**Project rules always win.** `CLAUDE.md` and `.claude/rules/` override anything these skills say. In particular:
- Use Bun only. Translate any `npm`, `npx`, `pnpm` or `yarn` command to `bun` / `bunx`.
- Run tests with `bun run test` (Vitest), never `bun test`, even though the `bun` skill suggests it.
- Do not use `bun:test`, `Bun.serve()` or `bun build` for this app: Django serves it, Vite builds it and Vitest tests it.
- Keep the project's setup: do not change ports, aliases, build targets or test `globals` because a skill example differs.
- Inertia connects the frontend to Django. Follow atomic design: atoms and molecules never use `useForm`, `usePage` or `router`, including through context providers.
- Design work stays within shadcn/ui and Tailwind. A skill's design advice never replaces the Spec-Driven workflow or approval gates.
- Do not install tools globally or add dependencies because a skill mentions them; ask first.
- The `accessibility` skill links to a `web-quality-audit` skill that is not included.

Sources and licenses: `.claude/third-party-skills.md`.

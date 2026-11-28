# Third-party skills: provenance

Vendored on 2026-11-25 from the curated registry of `autoskills` 0.4.1. The files are unmodified.
Verify from `.claude/skills/`: `shasum -a 256 -c ../third-party-skills.sha256`

| Skill | Upstream repository | Commit | License stated in the bundled files |
|---|---|---|---|
| `accessibility` | `addyosmani/web-quality-skills` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT (frontmatter) |
| `bun` | `midudev/autoskills` | `ed5c5789273d850c0c20526bf032bbbf71cb9beb` | none stated |
| `composition-patterns` | `vercel-labs/agent-skills` | `ce3e64e468f8fa09a2d075d102771838061fdac0` | MIT (frontmatter) |
| `frontend-design` | `anthropics/skills` | `dbd4588f9e1033efb41dad4bef2f7947c8993d44` | Apache 2.0 (`LICENSE.txt`) |
| `vite` | `antfu/skills` | `feb0f3aba6566426f12230e7fc7a10d97c1293bb` | none stated |
| `vitest` | `antfu/skills` | `feb0f3aba6566426f12230e7fc7a10d97c1293bb` | none stated |

"None stated" means the bundled files carry no license text; check the upstream repository before redistributing.

## Updating
Updates are manual. Do not run `autoskills` inside a project. To update a skill, read every new file before copying it
(look for `allowed-tools`, inline `!` commands and conflicts with project rules), then regenerate the checksum file.

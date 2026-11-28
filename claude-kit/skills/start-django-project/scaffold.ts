#!/usr/bin/env bun
/**
 * Creates a new project from the Django + Inertia template.
 *
 * Usage: bun scaffold.ts <name> [--template <dir>]
 *
 * The project is created in a new folder ./<name>. Every precondition is checked before
 * anything is created. On a later failure nothing is deleted: the script reports what exists.
 */
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const REQUIRED_TOOLS = ["git", "jq", "uv", "bun", "psql", "createdb", "pg_isready"];

const REQUIRED_FILES = [
  "CLAUDE.md",
  "pyproject.toml",
  "uv.lock",
  "package.json",
  "scripts/dev.ts",
  ".env.example",
  ".gitignore",
  "frontend/bun.lock",
  ".claude/settings.json",
  ".claude/commands/feature.md",
  ".claude/third-party-skills.sha256",
  ...["backend", "frontend", "security", "testing", "sdd-workflow", "third-party-skills"].map(
    (n) => `.claude/rules/${n}.md`,
  ),
  ...["bdd-test-engineer", "django-reviewer", "feature-writer", "security-auditor", "test-writer"].map(
    (n) => `.claude/agents/${n}.md`,
  ),
  ...["check-before-stop", "format", "protect-files", "sdd-gate"].map((n) => `.claude/hooks/${n}.sh`),
  ...[
    "accessibility",
    "bun",
    "composition-patterns",
    "frontend-design",
    "spec-driven-feature",
    "vite",
    "vitest",
  ].map((n) => `.claude/skills/${n}/SKILL.md`),
];

const NOT_COPIED = new Set([
  ".git",
  ".venv",
  "node_modules",
  "dist",
  "staticfiles",
  "__pycache__",
  ".mypy_cache",
  ".pytest_cache",
  ".ruff_cache",
  ".coverage",
  ".DS_Store",
  ".env",
  "sdd-phase",
  "settings.local.json",
]);

let created = "";

function fail(message: string): never {
  console.error(`\n✗ ${message}`);
  if (created) console.error(`Nothing was deleted. Left in place: ${created}`);
  process.exit(1);
}

function capture(cmd: string[]): string {
  const result = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe" });
  if (result.exitCode !== 0) fail(`${cmd.join(" ")}\n${result.stderr.toString()}`);
  return result.stdout.toString().trim();
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { template: { type: "string" } },
});

// ---------- 1. Preflight: nothing is created until all of this passes ----------
const [name, ...extra] = positionals;
if (!name || extra.length > 0) fail("Usage: bun scaffold.ts <name> [--template <dir>]");
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) || name.length > 40) {
  fail(`Invalid name '${name}'. Use lowercase letters, digits and single hyphens (max 40), e.g. my-app.`);
}

const template = resolve(values.template ?? join(homedir(), ".claude/templates/django-inertia"));
const target = resolve(process.cwd(), name);
const database = name.replaceAll("-", "_");
const title = name
  .split("-")
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(" ");

const missingTools = REQUIRED_TOOLS.filter((tool) => !Bun.which(tool));
if (missingTools.length > 0) fail(`Missing tools: ${missingTools.join(", ")}`);
if (!existsSync(template)) fail(`Template not found: ${template}`);
const incomplete = REQUIRED_FILES.filter((file) => !existsSync(join(template, file)));
if (incomplete.length > 0) fail(`Template is incomplete, missing:\n  ${incomplete.join("\n  ")}`);
if (existsSync(target)) fail(`'${target}' already exists. Choose another name or location.`);
if (Bun.spawnSync(["git", "rev-parse", "--is-inside-work-tree"], { stderr: "ignore" }).exitCode === 0) {
  fail(`'${process.cwd()}' is inside a git repository. Run this from a folder outside any repository.`);
}
if (Bun.spawnSync(["pg_isready", "-q", "-h", "localhost"]).exitCode !== 0) {
  fail("PostgreSQL is not accepting connections on localhost. Open the PostgreSQL app and retry.");
}
const taken = capture([
  "psql",
  "-h",
  "localhost",
  "-d",
  "postgres",
  "-XAtc",
  `SELECT datname FROM pg_database WHERE datname IN ('${database}', 'test_${database}')`,
]);
if (taken) fail(`Database already exists: ${taken.replaceAll("\n", ", ")}. It will not be reused or dropped.`);

// ---------- 2. Copy ----------
console.log(`Creating ${target}`);
cpSync(template, target, {
  recursive: true,
  verbatimSymlinks: true,
  filter: (source) => source === template || !NOT_COPIED.has(basename(source)),
});
created = `folder ${target}`;

// ---------- 3. Rename. Every edit must match, so a template change cannot be skipped silently ----------
function edit(file: string, from: string, to: string): void {
  const path = join(target, file);
  const text = readFileSync(path, "utf-8");
  if (!text.includes(from)) fail(`Rename failed: '${from.trim()}' not found in ${file}`);
  writeFileSync(path, text.replaceAll(from, () => to));
}

const localUrl = "postgres://localhost:5432/";
edit("pyproject.toml", 'name = "project-name"', `name = "${name}"`);
edit("package.json", '"name": "project-name"', `"name": "${name}"`);
edit("templates/app.html", "<title>Project</title>", `<title>${title}</title>`);
edit("frontend/src/components/organisms/AppHeader.tsx", "          Project\n", `          ${title}\n`);
edit("apps/core/views.py", '"app_name": "Project"', `"app_name": "${title}"`);
edit("apps/core/tests/test_views.py", '== "Project"', `== "${title}"`);
edit("config/settings/base.py", `${localUrl}project"`, `${localUrl}${database}"`);
edit(".env.example", `${localUrl}project`, `${localUrl}${database}`);
edit(".env.example", "createdb project", `createdb ${database}`);
edit("CLAUDE.md", "# Project\n", `# ${title}\n`);
edit("CLAUDE.md", "createdb project", `createdb ${database}`);

writeFileSync(
  join(target, "README.md"),
  `# ${title}

Django + Inertia + React. Created with \`/start-django-project\`.

## Run it
With the PostgreSQL app running:

\`\`\`bash
uv run python manage.py createsuperuser    # once, to be able to sign in
bun run dev                                # Django + Vite; Ctrl+C stops both
\`\`\`
Open http://localhost:8000.

## On another computer
\`\`\`bash
createdb ${database}
cp -n .env.example .env
uv sync && (cd frontend && bun install --frozen-lockfile)
uv run python manage.py migrate && uv run pre-commit install
\`\`\`

## Working with Claude Code
Start Claude Code in this folder. New behaviour goes through \`/feature <description>\`.
Commands, architecture, rules and deployment notes are in \`CLAUDE.md\`.
`,
);

// ---------- 4. Set up ----------
// Pin the database and settings so variables from the caller's shell cannot redirect migrations.
const env: Record<string, string | undefined> = { ...process.env, DATABASE_URL: `${localUrl}${database}` };
delete env.DJANGO_SETTINGS_MODULE;
delete env.VIRTUAL_ENV;

function run(cmd: string[], cwd = target): void {
  console.log(`→ ${cmd.join(" ")}`);
  const result = Bun.spawnSync(cmd, { cwd, env, stdout: "pipe", stderr: "pipe" });
  if (result.exitCode !== 0) {
    const output = `${result.stdout.toString()}\n${result.stderr.toString()}`.trim();
    fail(`Command failed: ${cmd.join(" ")}\n${output.split("\n").slice(-40).join("\n")}`);
  }
}

const frontend = join(target, "frontend");
run(["git", "init", "-q"]);
cpSync(join(target, ".env.example"), join(target, ".env"));
run(["createdb", "-h", "localhost", database]);
created += `, database ${database}`;
run(["uv", "lock", "--quiet"]); // records the new project name; keeps pinned versions
run(["uv", "sync", "--frozen"]);
run(["bun", "install", "--frozen-lockfile"], frontend);
run(["uv", "run", "python", "manage.py", "migrate", "--noinput"]);
run(["uv", "run", "pre-commit", "install"]);

// ---------- 5. Verify ----------
run(["uv", "run", "ruff", "check", "."]);
run(["uv", "run", "ruff", "format", "--check", "."]);
run(["uv", "run", "mypy", "."]);
run(["uv", "run", "pytest"]);
for (const script of ["format:check", "lint", "typecheck", "test", "build"]) {
  run(["bun", "run", script], frontend);
}
run(["shasum", "-a", "256", "-c", "../third-party-skills.sha256"], join(target, ".claude/skills"));

console.log(`
✓ Project '${name}' is ready and all checks passed.
  Folder:   ${target}
  Database: ${database}

Next: open a NEW Claude Code session in the project so its rules, agents, hooks and skills load:
  cd ${JSON.stringify(target)} && claude
Then describe your first feature with /feature <description>.
No commit was made yet.`);

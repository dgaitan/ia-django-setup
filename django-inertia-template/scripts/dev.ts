/**
 * `bun run dev`: starts Django and Vite in one terminal. Ctrl+C stops both.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";

const root = resolve(import.meta.dirname, "..");
const frontend = join(root, "frontend");
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;

const services = [
  {
    name: "django",
    color: 32,
    cwd: root,
    cmd: ["uv", "run", "python", "manage.py", "runserver", ...(useColor ? ["--force-color"] : [])],
  },
  { name: "vite", color: 35, cwd: frontend, cmd: ["bun", "run", "dev"] },
];

function fail(message: string): never {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

// ---------- Preflight: stop with one clear message before any server starts ----------
if (!existsSync(join(frontend, "node_modules"))) {
  fail("Frontend dependencies are missing. Run: cd frontend && bun install");
}
const check = spawnSync("uv", ["run", "python", "manage.py", "migrate", "--check"], {
  cwd: root,
  stdio: "inherit",
});
if (check.status !== 0) {
  fail(
    "Database check failed. Make sure PostgreSQL is running, then run: uv run python manage.py migrate",
  );
}

// ---------- Run ----------
const env = {
  ...process.env,
  PYTHONUNBUFFERED: "1",
  ...(useColor ? { FORCE_COLOR: "1" } : {}),
};
let stopping = false;
let exitCode = 0;
let running = services.length;

const children = services.map(({ name, color, cwd, cmd }) => {
  const label = `${name.padEnd(6)} |`;
  const prefix = useColor ? `\x1b[${color}m${label}\x1b[0m` : label;
  // detached gives each service its own process group, so stopping it also stops its
  // grandchildren (Django's autoreloader, the Vite process behind `bun run`).
  const child = spawn(cmd[0]!, cmd.slice(1), {
    cwd,
    env,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (const stream of [child.stdout, child.stderr]) {
    createInterface({ input: stream }).on("line", (line) => {
      // On shutdown `bun run` reports the signal we sent as an error; that line is only noise.
      if (stopping && line.startsWith("error: script ")) return;
      console.log(`${prefix} ${line}`);
    });
  }
  child.on("error", (error) => console.error(`${prefix} ${error.message}`));
  child.on("exit", (code, signal) => {
    if (stopping) return;
    console.error(`${prefix} stopped (${signal ?? `exit ${code}`}); stopping the others.`);
    stop(code || 1);
  });
  // "close" fires once the process has ended and nothing holds its output open.
  child.on("close", () => {
    running -= 1;
    if (running === 0) process.exit(exitCode);
  });
  return child;
});

function signalAll(signal: NodeJS.Signals): void {
  for (const { pid } of children) {
    if (pid === undefined) continue;
    try {
      process.kill(-pid, signal);
    } catch {
      // The process group has already ended.
    }
  }
}

function stop(code: number): void {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  signalAll("SIGTERM");
  setTimeout(() => {
    signalAll("SIGKILL");
    process.exit(exitCode);
  }, 5000).unref();
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.on(signal, () => stop(0));
}

console.log("\nApp: http://localhost:8000  (Ctrl+C stops everything)\n");

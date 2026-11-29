import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";
import { TEST_BASE_URL, TEST_PORT } from "./server";

let child: ChildProcessWithoutNullStreams | null = null;

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Boots a real Next.js dev server once for the whole test run, so the auth
 * and role-check tests exercise the real route handlers (which use
 * `next/headers` and only work inside an actual request).
 */
export async function setup() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set to run the test suite (see README.md).");
  }

  const nextBin = path.join(process.cwd(), "node_modules", ".bin", "next");
  // detached so the whole process group (next's own server child) can be
  // killed in one go in teardown(); next itself spawns a child process.
  child = spawn(nextBin, ["dev", "-p", String(TEST_PORT)], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: "test" },
    stdio: "pipe",
    detached: true,
  });

  let output = "";
  child.stdout.on("data", (chunk) => (output += chunk.toString()));
  child.stderr.on("data", (chunk) => (output += chunk.toString()));

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetchWithTimeout(`${TEST_BASE_URL}/api/health`, 2_000);
      if (res.ok) return;
    } catch {
      // Server not accepting connections yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Next.js dev server did not become ready in time.\n${output}`);
}

export async function teardown() {
  if (!child || child.pid === undefined) return;
  try {
    // Negative pid: kill the whole detached process group (next dev + its server child).
    process.kill(-child.pid, "SIGKILL");
  } catch {
    child.kill("SIGKILL");
  }
}

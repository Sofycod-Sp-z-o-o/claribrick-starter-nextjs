import { readFileSync } from "node:fs";
import path from "node:path";
import { prisma } from "./prisma";

interface PackageJson {
  version: string;
}

let cachedVersion: string | null = null;

function readVersion(): string {
  if (cachedVersion) return cachedVersion;
  const raw = readFileSync(path.join(process.cwd(), "package.json"), "utf8");
  const pkg = JSON.parse(raw) as PackageJson;
  cachedVersion = pkg.version;
  return cachedVersion;
}

/** The name of the most recently applied migration, read from Prisma's own migrations table. Null if none has run yet. */
async function currentMigration(): Promise<string | null> {
  const rows = await prisma.$queryRawUnsafe<{ migration_name: string }[]>(
    `SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 1`,
  );
  return rows[0]?.migration_name ?? null;
}

export interface HealthReport {
  status: "ok" | "degraded";
  version: string;
  database: "ok" | "down";
  migration: string | null;
}

/** Builds the `/api/health` report. Never throws: a database failure is reported as `database: "down"`. */
export async function buildHealthReport(): Promise<HealthReport> {
  const version = readVersion();
  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    const migration = await currentMigration().catch(() => null);
    return { status: "ok", version, database: "ok", migration };
  } catch {
    return { status: "degraded", version, database: "down", migration: null };
  }
}

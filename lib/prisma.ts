import { PrismaClient } from "@prisma/client";

// A single PrismaClient instance per process; reused across hot reloads in dev
// so a code change does not exhaust the database's connection pool.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

import { z } from "zod";

/**
 * Every environment variable the app reads, validated once at startup.
 * `.env.example` lists each one with a safe default.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_COOKIE_NAME: z.string().default("session"),
  SESSION_INACTIVITY_HOURS: z.coerce.number().positive().default(8),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  LOGIN_RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().positive().default(15),
  SEED_ADMIN_EMAIL: z.string().email().default("admin@example.com"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

/** Parses and validates process.env once. Throws with a readable message if something is missing or malformed. */
export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  cached = parsed.data;
  return cached;
}

/** Test-only: clears the cached env so a test can re-validate with different process.env values. */
export function resetEnvCache(): void {
  cached = null;
}

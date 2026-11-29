import { getEnv } from "./env";

/**
 * In-memory fixed-window rate limiter keyed by a string (e.g. an IP address).
 * Good enough for a single instance / starter template; a multi-instance
 * deployment should swap this for a shared store (e.g. Redis) behind the
 * same `checkRateLimit` signature.
 */
const attempts = new Map<string, { count: number; windowStart: number }>();

export function checkRateLimit(key: string): { allowed: boolean } {
  const env = getEnv();
  const windowMs = env.LOGIN_RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.windowStart >= windowMs) {
    attempts.set(key, { count: 1, windowStart: now });
    return { allowed: true };
  }
  entry.count += 1;
  if (entry.count > env.LOGIN_RATE_LIMIT_MAX) {
    return { allowed: false };
  }
  return { allowed: true };
}

/** Test-only: clears all tracked attempts. */
export function resetRateLimit(): void {
  attempts.clear();
}

export function clientKeyFromRequest(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

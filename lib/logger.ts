import pino from "pino";

/**
 * JSON logger. Never pass a password, token, or session id as a field value —
 * only ids, counts, durations, and error codes belong in logs.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "claribrick-starter-nextjs" },
  redact: {
    paths: [
      "password",
      "passwordHash",
      "*.password",
      "*.passwordHash",
      "req.headers.authorization",
      "req.headers.cookie",
    ],
    censor: "[redacted]",
  },
});

/** A short, URL-safe id to correlate one request's log lines. */
export function newRequestId(): string {
  return crypto.randomUUID();
}

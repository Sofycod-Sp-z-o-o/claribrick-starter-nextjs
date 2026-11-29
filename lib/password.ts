import { hash, verify } from "@node-rs/argon2";

// Argon2id with OWASP-recommended minimums for an interactive login.
const OPTIONS = {
  algorithm: 2, // Argon2id
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

/** Hashes a plain-text password. The plain text itself is never stored or logged. */
export function hashPassword(plain: string): Promise<string> {
  return hash(plain, OPTIONS);
}

/** Verifies a plain-text password against a stored Argon2id hash. */
export function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  return verify(hashed, plain);
}

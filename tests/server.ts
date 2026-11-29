// Shared constants for the integration test suite: every spec and the
// global setup/teardown hooks point at the same address.
export const TEST_PORT = 4010;
export const TEST_BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

/** Pulls the session cookie's value out of a `set-cookie` response header. */
export function extractSessionCookie(res: Response, cookieName: string): string | null {
  const raw = res.headers.get("set-cookie");
  if (!raw) return null;
  const match = raw.match(new RegExp(`${cookieName}=([^;]+)`));
  return match ? `${cookieName}=${match[1]}` : null;
}

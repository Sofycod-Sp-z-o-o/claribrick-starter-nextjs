import type { Role } from "@prisma/client";
import { getSessionUser, type SessionUser } from "./session";
import { problems } from "./problem";

/** Resolves the signed-in user and checks their role; returns a ready-made response on failure. */
export async function requireRole(
  allowed: Role[],
): Promise<{ ok: true; user: SessionUser } | { ok: false; response: Response }> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, response: problems.unauthorized() };
  }
  if (!allowed.includes(user.role)) {
    return { ok: false, response: problems.forbidden() };
  }
  return { ok: true, user };
}

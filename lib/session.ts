import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { getEnv } from "./env";
import type { Role } from "@prisma/client";

export interface SessionUser {
  id: string;
  email: string;
  role: Role;
}

/** Creates a server-side session row and returns its id (the value to put in the cookie). */
export async function createSession(userId: string): Promise<{ id: string; expiresAt: Date }> {
  const env = getEnv();
  const expiresAt = new Date(Date.now() + env.SESSION_INACTIVITY_HOURS * 60 * 60 * 1000);
  const session = await prisma.session.create({ data: { userId, expiresAt } });
  return { id: session.id, expiresAt: session.expiresAt };
}

/** Looks up a session by id, checking expiry. Returns null for a missing or expired session (never throws). */
export async function loadSession(sessionId: string): Promise<SessionUser | null> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) return null;
  return { id: session.user.id, email: session.user.email, role: session.user.role };
}

/** Slides the inactivity window forward on each authenticated request. */
export async function touchSession(sessionId: string): Promise<void> {
  const env = getEnv();
  const expiresAt = new Date(Date.now() + env.SESSION_INACTIVITY_HOURS * 60 * 60 * 1000);
  await prisma.session.update({ where: { id: sessionId }, data: { expiresAt } }).catch(() => undefined);
}

/** Deletes a session row. Idempotent: a missing id is not an error. */
export async function destroySession(sessionId: string): Promise<void> {
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
}

export function sessionCookieName(): string {
  return getEnv().SESSION_COOKIE_NAME;
}

/** Reads the current request's session cookie and resolves the signed-in user, or null. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const sessionId = store.get(sessionCookieName())?.value;
  if (!sessionId) return null;
  const user = await loadSession(sessionId);
  if (user) await touchSession(sessionId);
  return user;
}

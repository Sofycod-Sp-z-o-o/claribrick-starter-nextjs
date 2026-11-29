import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSession, sessionCookieName } from "@/lib/session";
import { problems } from "@/lib/problem";
import { withRequestLog } from "@/lib/requestLog";
import { checkRateLimit, clientKeyFromRequest } from "@/lib/rateLimit";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const POST = withRequestLog("auth.login", async (req, requestId) => {
  const key = clientKeyFromRequest(req);
  if (!checkRateLimit(`login:${key}`).allowed) {
    return problems.rateLimited();
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return problems.validation("Request body must be valid JSON.");
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return problems.validation(parsed.error.issues.map((i) => i.message).join("; "));
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Same response shape for a missing user and a wrong password: never reveal which one it was.
    return problems.invalidCredentials();
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return problems.invalidCredentials();
  }

  const session = await createSession(user.id);
  const res = NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } }, { status: 200 });
  const env = getEnv();
  res.cookies.set(sessionCookieName(), session.id, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
  });
  res.headers.set("x-request-id", requestId);
  return res;
});

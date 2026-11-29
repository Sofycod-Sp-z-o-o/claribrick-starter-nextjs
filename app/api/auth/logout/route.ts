import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { destroySession, sessionCookieName } from "@/lib/session";
import { withRequestLog } from "@/lib/requestLog";

export const dynamic = "force-dynamic";

export const POST = withRequestLog("auth.logout", async () => {
  const store = await cookies();
  const sessionId = store.get(sessionCookieName())?.value;
  if (sessionId) {
    await destroySession(sessionId);
  }
  const res = new NextResponse(null, { status: 204 });
  res.cookies.delete(sessionCookieName());
  return res;
});

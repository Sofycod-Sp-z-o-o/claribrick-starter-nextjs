import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authorize";
import { withRequestLog } from "@/lib/requestLog";

export const dynamic = "force-dynamic";

/**
 * Example role-gated route: only `admin` may call it. A signed-in `user`
 * gets 403; a visitor with no session gets 401. Use this as the template
 * for any route that needs more than "signed in".
 */
export const GET = withRequestLog("admin.ping", async () => {
  const check = await requireRole(["admin"]);
  if (!check.ok) return check.response;
  return NextResponse.json({ ok: true, as: check.user.email }, { status: 200 });
});

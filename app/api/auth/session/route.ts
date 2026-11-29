import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { problems } from "@/lib/problem";
import { withRequestLog } from "@/lib/requestLog";

export const dynamic = "force-dynamic";

export const GET = withRequestLog("auth.session", async () => {
  const user = await getSessionUser();
  if (!user) {
    return problems.unauthorized();
  }
  return NextResponse.json({ user }, { status: 200 });
});

import { NextResponse } from "next/server";
import { buildHealthReport } from "@/lib/health";
import { withRequestLog } from "@/lib/requestLog";

export const dynamic = "force-dynamic";

export const GET = withRequestLog("health", async () => {
  const report = await buildHealthReport();
  return NextResponse.json(report, { status: 200 });
});

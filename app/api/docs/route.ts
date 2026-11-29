import { readFileSync } from "node:fs";
import path from "node:path";
import { problems } from "@/lib/problem";
import { withRequestLog } from "@/lib/requestLog";

export const dynamic = "force-dynamic";

/** Serves `docs/api-contract.yaml` as is. Outside production only: never expose the contract on a live deployment. */
export const GET = withRequestLog("docs", async () => {
  if (process.env.NODE_ENV === "production") {
    return problems.notFound();
  }
  const file = readFileSync(path.join(process.cwd(), "docs", "api-contract.yaml"), "utf8");
  return new Response(file, {
    status: 200,
    headers: { "Content-Type": "application/yaml; charset=utf-8" },
  });
});

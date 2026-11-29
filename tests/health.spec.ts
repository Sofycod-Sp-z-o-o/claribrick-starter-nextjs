import { describe, expect, it } from "vitest";
import { TEST_BASE_URL } from "./server";

describe("GET /api/health", () => {
  it("reports status, version, database, and migration", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/health`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(typeof body.version).toBe("string");
    expect(body.database).toBe("ok");
    expect(typeof body.migration === "string" || body.migration === null).toBe(true);
  });
});

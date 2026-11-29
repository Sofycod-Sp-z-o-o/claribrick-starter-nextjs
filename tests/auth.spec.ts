import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/password";
import { TEST_BASE_URL, extractSessionCookie } from "./server";

const prisma = new PrismaClient();
const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "session";
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const adminEmail = `admin-${suffix}@example.com`;
const userEmail = `user-${suffix}@example.com`;
const plainPassword = "correct-horse-battery-staple";

let expiredSessionCookie: string;

beforeAll(async () => {
  const passwordHash = await hashPassword(plainPassword);
  await prisma.user.create({ data: { email: adminEmail, passwordHash, role: "admin" } });
  const user = await prisma.user.create({ data: { email: userEmail, passwordHash, role: "user" } });

  const expired = await prisma.session.create({
    data: { userId: user.id, expiresAt: new Date(Date.now() - 60_000) },
  });
  expiredSessionCookie = `${COOKIE_NAME}=${expired.id}`;
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { in: [adminEmail, userEmail] } } });
  await prisma.$disconnect();
});

describe("POST /api/auth/login", () => {
  it("signs in with the correct password and sets a session cookie", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: plainPassword }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user.email).toBe(userEmail);
    expect(body.user.role).toBe("user");
    expect(extractSessionCookie(res, COOKIE_NAME)).not.toBeNull();
  });

  it("rejects the wrong password as application/problem+json invalid_credentials", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: "not-the-password" }),
    });
    expect(res.status).toBe(401);
    expect(res.headers.get("content-type")).toContain("application/problem+json");
    const body = await res.json();
    expect(body.code).toBe("invalid_credentials");
  });

  it("rejects an unknown email with the same code (never reveals which part was wrong)", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: `nobody-${suffix}@example.com`, password: "whatever" }),
    });
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.code).toBe("invalid_credentials");
  });
});

describe("GET /api/auth/session", () => {
  it("returns 401 with no cookie", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/auth/session`);
    expect(res.status).toBe(401);
  });

  it("returns 401 for an expired session", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/auth/session`, {
      headers: { cookie: expiredSessionCookie },
    });
    expect(res.status).toBe(401);
  });

  it("returns the signed-in user for a valid cookie", async () => {
    const login = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: plainPassword }),
    });
    const cookie = extractSessionCookie(login, COOKIE_NAME);
    expect(cookie).not.toBeNull();

    const res = await fetch(`${TEST_BASE_URL}/api/auth/session`, {
      headers: { cookie: cookie! },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user.email).toBe(userEmail);
  });
});

describe("POST /api/auth/logout", () => {
  it("clears the session so it can no longer be used", async () => {
    const login = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: plainPassword }),
    });
    const cookie = extractSessionCookie(login, COOKIE_NAME)!;

    const logout = await fetch(`${TEST_BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { cookie },
    });
    expect(logout.status).toBe(204);

    const after = await fetch(`${TEST_BASE_URL}/api/auth/session`, { headers: { cookie } });
    expect(after.status).toBe(401);
  });
});

describe("GET /api/admin/ping (role check)", () => {
  it("returns 401 with no session", async () => {
    const res = await fetch(`${TEST_BASE_URL}/api/admin/ping`);
    expect(res.status).toBe(401);
  });

  it("returns 403 for a signed-in user without the admin role", async () => {
    const login = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, password: plainPassword }),
    });
    const cookie = extractSessionCookie(login, COOKIE_NAME)!;

    const res = await fetch(`${TEST_BASE_URL}/api/admin/ping`, { headers: { cookie } });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.code).toBe("forbidden");
  });

  it("returns 200 for a signed-in admin", async () => {
    const login = await fetch(`${TEST_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password: plainPassword }),
    });
    const cookie = extractSessionCookie(login, COOKIE_NAME)!;

    const res = await fetch(`${TEST_BASE_URL}/api/admin/ping`, { headers: { cookie } });
    expect(res.status).toBe(200);
  });
});

import { NextResponse } from "next/server";

/** RFC 7807 problem+json body. `code` is the machine-readable discriminator clients branch on. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  code: string;
  detail?: string;
}

const TYPE_BASE = "https://errors.claribrick.dev";

/** Builds a `application/problem+json` response. */
export function problem(status: number, code: string, title: string, detail?: string): NextResponse {
  const body: ProblemDetails = {
    type: `${TYPE_BASE}/${code}`,
    title,
    status,
    code,
    ...(detail ? { detail } : {}),
  };
  return NextResponse.json(body, {
    status,
    headers: { "Content-Type": "application/problem+json" },
  });
}

export const problems = {
  invalidCredentials: () => problem(401, "invalid_credentials", "Invalid email or password."),
  unauthorized: () => problem(401, "unauthorized", "Sign in to continue."),
  forbidden: () => problem(403, "forbidden", "You do not have permission to do this."),
  validation: (detail: string) => problem(422, "validation_failed", "The request body is invalid.", detail),
  rateLimited: () => problem(429, "rate_limited", "Too many attempts. Try again later."),
  notFound: () => problem(404, "not_found", "Not found."),
  internal: () => problem(500, "internal_error", "Something went wrong."),
};

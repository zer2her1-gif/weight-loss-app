import { NextResponse } from "next/server";
import { ZodError, type ZodSchema } from "zod";
import { getCurrentUser } from "./auth";
import type { User } from "./types";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400, fieldErrors?: Record<string, string>) {
  return NextResponse.json({ ok: false, error: message, fieldErrors }, { status });
}

export async function requireApiUser(): Promise<
  { user: User; response: null } | { user: null; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, response: fail("Please sign in to continue.", 401) };
  }
  return { user, response: null };
}

export function parseWith<T>(schema: ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fail(error.issues[0]?.message ?? "Please check your input.", 422, fieldErrors);
  }
  console.error(error);
  return fail("Something went wrong. Please try again.", 500);
}

export async function readJSON(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new Error("INVALID_JSON");
  }
}

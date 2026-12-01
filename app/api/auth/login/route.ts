import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { handleError, fail, ok, readJSON } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await readJSON(request));

    if (!rateLimit(clientKey(request, `login:${body.email}`), 8, 15 * 60 * 1000)) {
      return fail("Too many sign-in attempts. Please wait a few minutes.", 429);
    }

    const user = db
      .prepare("SELECT id, password_hash FROM users WHERE email = ?")
      .get(body.email) as { id: number; password_hash: string } | undefined;

    const valid = user ? await verifyPassword(body.password, user.password_hash) : false;
    if (!user || !valid) {
      return fail("Email or password is incorrect.", 401);
    }

    await createSession(user.id);
    const profile = db
      .prepare("SELECT onboarded FROM profiles WHERE user_id = ?")
      .get(user.id) as { onboarded: number } | undefined;

    return ok({ onboarded: Boolean(profile?.onboarded) });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

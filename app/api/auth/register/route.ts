import { db } from "@/lib/db";
import { createSession, hashPassword, sanitizeName } from "@/lib/auth";
import { handleError, fail, ok, readJSON } from "@/lib/api";
import { registerSchema } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    if (!rateLimit(clientKey(request, "register"), 10, 60 * 60 * 1000)) {
      return fail("Too many attempts. Please try again later.", 429);
    }

    const body = registerSchema.parse(await readJSON(request));
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(body.email) as { id: number } | undefined;

    if (existing) {
      return fail("An account with this email already exists. Try signing in.", 409);
    }

    const passwordHash = await hashPassword(body.password);
    const result = db.transaction(() => {
      const inserted = db
        .prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)")
        .run(body.email, sanitizeName(body.name), passwordHash);
      const userId = Number(inserted.lastInsertRowid);
      db.prepare("INSERT INTO profiles (user_id) VALUES (?)").run(userId);
      return userId;
    })();

    await createSession(result);
    return ok({ onboarded: false });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

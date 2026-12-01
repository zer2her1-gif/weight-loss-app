import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { passwordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = passwordSchema.parse(await readJSON(request));
    const row = db
      .prepare("SELECT password_hash FROM users WHERE id = ?")
      .get(auth.user.id) as { password_hash: string };

    const valid = await verifyPassword(body.currentPassword, row.password_hash);
    if (!valid) return fail("Your current password is incorrect.", 400);

    if (body.currentPassword === body.newPassword) {
      return fail("Choose a new password that is different from your current one.", 400);
    }

    const hash = await hashPassword(body.newPassword);
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, auth.user.id);
    return ok({ updated: true });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

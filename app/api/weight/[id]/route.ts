import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok } from "@/lib/api";
import { getLatestWeight } from "@/lib/queries";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const { id } = await context.params;
    const entryId = Number(id);
    if (!Number.isInteger(entryId)) return fail("Invalid entry.", 400);

    const result = db
      .prepare("DELETE FROM weight_logs WHERE id = ? AND user_id = ?")
      .run(entryId, auth.user.id);
    if (result.changes === 0) return fail("Entry not found.", 404);

    const latest = getLatestWeight(auth.user.id);
    if (latest) {
      db.prepare("UPDATE profiles SET current_weight_kg = ? WHERE user_id = ?").run(
        latest.weight_kg,
        auth.user.id
      );
    }

    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

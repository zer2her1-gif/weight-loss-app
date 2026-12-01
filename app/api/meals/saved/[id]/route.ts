import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok } from "@/lib/api";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const { id } = await context.params;
    const mealId = Number(id);
    if (!Number.isInteger(mealId)) return fail("Invalid meal.", 400);

    const result = db
      .prepare("DELETE FROM saved_meals WHERE id = ? AND user_id = ?")
      .run(mealId, auth.user.id);
    if (result.changes === 0) return fail("Saved meal not found.", 404);

    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { foodEntryUpdateSchema } from "@/lib/validation";
import type { FoodEntry } from "@/lib/types";
import { round } from "@/lib/utils";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const { id } = await context.params;
    const entryId = Number(id);
    if (!Number.isInteger(entryId)) return fail("Invalid entry.", 400);

    const entry = db
      .prepare("SELECT * FROM food_entries WHERE id = ? AND user_id = ?")
      .get(entryId, auth.user.id) as FoodEntry | undefined;
    if (!entry) return fail("Entry not found.", 404);

    const body = foodEntryUpdateSchema.parse(await readJSON(request));
    const quantity = body.quantity ?? entry.quantity;
    const perCalories =
      body.calories ?? (entry.quantity > 0 ? entry.calories / entry.quantity : entry.calories);
    const perProtein =
      body.protein ?? (entry.quantity > 0 ? entry.protein / entry.quantity : entry.protein);
    const perCarbs =
      body.carbs ?? (entry.quantity > 0 ? entry.carbs / entry.quantity : entry.carbs);
    const perFat = body.fat ?? (entry.quantity > 0 ? entry.fat / entry.quantity : entry.fat);

    db.prepare(
      `UPDATE food_entries
       SET meal_type = ?, quantity = ?, calories = ?, protein = ?, carbs = ?, fat = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      body.mealType ?? entry.meal_type,
      quantity,
      round(perCalories * quantity, 1),
      round(perProtein * quantity, 1),
      round(perCarbs * quantity, 1),
      round(perFat * quantity, 1),
      entryId,
      auth.user.id
    );

    const updated = db.prepare("SELECT * FROM food_entries WHERE id = ?").get(entryId);
    return ok({ entry: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const { id } = await context.params;
    const entryId = Number(id);
    if (!Number.isInteger(entryId)) return fail("Invalid entry.", 400);

    const result = db
      .prepare("DELETE FROM food_entries WHERE id = ? AND user_id = ?")
      .run(entryId, auth.user.id);

    if (result.changes === 0) return fail("Entry not found.", 404);
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}

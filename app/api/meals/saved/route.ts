import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { savedMealSchema } from "@/lib/validation";
import { round } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = savedMealSchema.parse(await readJSON(request));
    const calories = round(body.items.reduce((sum, item) => sum + item.calories, 0), 1);
    const protein = round(body.items.reduce((sum, item) => sum + item.protein, 0), 1);
    const carbs = round(body.items.reduce((sum, item) => sum + item.carbs, 0), 1);
    const fat = round(body.items.reduce((sum, item) => sum + item.fat, 0), 1);

    const result = db
      .prepare(
        `INSERT INTO saved_meals
           (user_id, name, description, meal_type, calories, protein, carbs, fat, items)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        auth.user.id,
        body.name,
        body.description,
        body.mealType,
        calories,
        protein,
        carbs,
        fat,
        JSON.stringify(body.items)
      );

    return ok({ id: Number(result.lastInsertRowid) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { foodEntrySchema } from "@/lib/validation";
import { getFoodById } from "@/lib/queries";
import { round } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = foodEntrySchema.parse(await readJSON(request));
    let name = body.name;
    let serving = body.serving;
    let perCalories = body.calories;
    let perProtein = body.protein;
    let perCarbs = body.carbs;
    let perFat = body.fat;

    if (body.foodId) {
      const food = getFoodById(body.foodId);
      if (!food || (food.user_id !== null && food.user_id !== auth.user.id)) {
        return fail("That food could not be found.", 404);
      }
      name = food.name;
      serving = food.serving;
      perCalories = food.calories;
      perProtein = food.protein;
      perCarbs = food.carbs;
      perFat = food.fat;
    }

    const result = db
      .prepare(
        `INSERT INTO food_entries
           (user_id, date, meal_type, food_id, name, serving, quantity, calories, protein, carbs, fat)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        auth.user.id,
        body.date,
        body.mealType,
        body.foodId ?? null,
        name,
        serving,
        body.quantity,
        round(perCalories * body.quantity, 1),
        round(perProtein * body.quantity, 1),
        round(perCarbs * body.quantity, 1),
        round(perFat * body.quantity, 1)
      );

    const entry = db
      .prepare("SELECT * FROM food_entries WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    return ok({ entry }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

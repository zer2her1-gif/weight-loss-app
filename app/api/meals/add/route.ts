import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { mealAddSchema } from "@/lib/validation";
import { round } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = mealAddSchema.parse(await readJSON(request));

    const insert = db.prepare(
      `INSERT INTO food_entries
         (user_id, date, meal_type, food_id, name, serving, quantity, calories, protein, carbs, fat)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const count = db.transaction(() => {
      let inserted = 0;
      for (const item of body.items) {
        insert.run(
          auth.user.id,
          body.date,
          body.mealType,
          item.foodId ?? null,
          item.name,
          item.serving,
          item.quantity,
          round(item.calories, 1),
          round(item.protein, 1),
          round(item.carbs, 1),
          round(item.fat, 1)
        );
        inserted += 1;
      }
      return inserted;
    })();

    return ok({ added: count }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { workoutLogSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = workoutLogSchema.parse(await readJSON(request));
    const plan = db
      .prepare("SELECT * FROM workout_plans WHERE id = ?")
      .get(body.planId) as
      | { id: number; duration_min: number; calories: number }
      | undefined;
    if (!plan) return fail("Workout not found.", 404);

    db.prepare(
      `INSERT INTO workout_logs (user_id, plan_id, date, duration_min, calories_burned, completed)
       VALUES (?, ?, ?, ?, ?, 1)
       ON CONFLICT(user_id, plan_id, date) DO NOTHING`
    ).run(auth.user.id, plan.id, body.date, plan.duration_min, plan.calories);

    return ok({ completed: true });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const url = new URL(request.url);
    const planId = Number(url.searchParams.get("planId"));
    const date = url.searchParams.get("date") ?? "";

    if (!planId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return fail("Invalid workout log.", 400);
    }

    const result = db
      .prepare("DELETE FROM workout_logs WHERE user_id = ? AND plan_id = ? AND date = ?")
      .run(auth.user.id, planId, date);

    if (result.changes === 0) return fail("Workout log not found.", 404);
    return ok({ removed: true });
  } catch (error) {
    return handleError(error);
  }
}

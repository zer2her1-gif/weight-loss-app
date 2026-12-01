import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { calculatePlan } from "@/lib/nutrition";
import { updateProfileSchema } from "@/lib/validation";
import { todayISO } from "@/lib/utils";
import { sanitizeName } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = updateProfileSchema.parse(await readJSON(request));
    const plan = calculatePlan({
      gender: body.gender,
      age: body.age,
      heightCm: body.heightCm,
      weightKg: body.weightKg,
      targetWeightKg: body.targetWeightKg,
      activityLevel: body.activityLevel,
      weeklyGoalKg: body.weeklyGoalKg,
      goal: body.goal,
    });

    db.transaction(() => {
      db.prepare("UPDATE users SET name = ? WHERE id = ?").run(
        sanitizeName(body.name),
        auth.user.id
      );
      db.prepare(
        `UPDATE profiles SET
           age = ?, gender = ?, height_cm = ?, current_weight_kg = ?, target_weight_kg = ?,
           activity_level = ?, weekly_goal_kg = ?, goal = ?, daily_calorie_goal = ?,
           protein_goal = ?, water_goal_ml = ?, weekly_workout_goal = ?,
           dietary_restrictions = ?, food_preferences = ?, updated_at = datetime('now')
         WHERE user_id = ?`
      ).run(
        body.age,
        body.gender,
        body.heightCm,
        body.weightKg,
        body.targetWeightKg,
        body.activityLevel,
        body.weeklyGoalKg,
        body.goal,
        plan.calories,
        plan.protein,
        plan.waterMl,
        body.weeklyWorkoutGoal,
        JSON.stringify(body.dietaryRestrictions),
        JSON.stringify(body.foodPreferences),
        auth.user.id
      );
      db.prepare(
        `INSERT INTO weight_logs (user_id, date, weight_kg)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id, date) DO UPDATE SET weight_kg = excluded.weight_kg`
      ).run(auth.user.id, todayISO(), body.weightKg);
    })();

    return ok({ plan, name: sanitizeName(body.name) });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

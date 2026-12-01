import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { calculatePlan } from "@/lib/nutrition";
import { onboardingSchema } from "@/lib/validation";
import { todayISO } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = onboardingSchema.parse(await readJSON(request));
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

    const today = todayISO();

    db.transaction(() => {
      db.prepare(
        `INSERT INTO profiles (
           user_id, age, gender, height_cm, current_weight_kg, target_weight_kg,
           activity_level, weekly_goal_kg, goal, daily_calorie_goal, protein_goal,
           water_goal_ml, dietary_restrictions, food_preferences, onboarded, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
         ON CONFLICT(user_id) DO UPDATE SET
           age = excluded.age,
           gender = excluded.gender,
           height_cm = excluded.height_cm,
           current_weight_kg = excluded.current_weight_kg,
           target_weight_kg = excluded.target_weight_kg,
           activity_level = excluded.activity_level,
           weekly_goal_kg = excluded.weekly_goal_kg,
           goal = excluded.goal,
           daily_calorie_goal = excluded.daily_calorie_goal,
           protein_goal = excluded.protein_goal,
           water_goal_ml = excluded.water_goal_ml,
           dietary_restrictions = excluded.dietary_restrictions,
           food_preferences = excluded.food_preferences,
           onboarded = 1,
           updated_at = datetime('now')`
      ).run(
        auth.user.id,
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
        JSON.stringify(body.dietaryRestrictions),
        JSON.stringify(body.foodPreferences)
      );

      db.prepare(
        `INSERT INTO weight_logs (user_id, date, weight_kg, note)
         VALUES (?, ?, ?, 'Starting weight')
         ON CONFLICT(user_id, date) DO UPDATE SET weight_kg = excluded.weight_kg`
      ).run(auth.user.id, today, body.weightKg);
    })();

    return ok({ plan });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

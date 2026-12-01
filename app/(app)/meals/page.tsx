import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { getSavedMeals } from "@/lib/queries";
import { calculatePlan } from "@/lib/nutrition";
import { generateMealPlan } from "@/lib/meal-planner";
import { MealPlanner } from "@/components/meals/meal-planner";

export const metadata: Metadata = { title: "Meal plans" };

export default async function MealsPage() {
  const { user, profile } = await requireProfile();
  const savedMeals = getSavedMeals(user.id);

  const plan =
    profile.age && profile.height_cm && profile.current_weight_kg && profile.target_weight_kg
      ? calculatePlan({
          gender: profile.gender ?? "other",
          age: profile.age,
          heightCm: profile.height_cm,
          weightKg: profile.current_weight_kg,
          targetWeightKg: profile.target_weight_kg,
          activityLevel: profile.activity_level ?? "light",
          weeklyGoalKg: profile.weekly_goal_kg ?? 0.5,
          goal: profile.goal,
        })
      : null;

  const calories = profile.daily_calorie_goal ?? 1800;
  const initialMeals = generateMealPlan(profile);

  return (
    <MealPlanner
      calories={calories}
      proteinGoal={profile.protein_goal ?? plan?.protein ?? 110}
      carbsGoal={plan?.carbs ?? Math.round((calories * 0.45) / 4)}
      fatGoal={plan?.fat ?? Math.round((calories * 0.27) / 9)}
      restrictions={profile.dietary_restrictions}
      preferences={profile.food_preferences}
      initialMeals={initialMeals}
      savedMeals={savedMeals}
    />
  );
}

import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { getEntriesForDate, getFoodEntries } from "@/lib/queries";
import { calculatePlan } from "@/lib/nutrition";
import { isoDaysAgo, todayISO } from "@/lib/utils";
import { FoodTracker } from "@/components/food/food-tracker";
import type { MealType } from "@/lib/types";

export const metadata: Metadata = { title: "Food log" };

const MEALS: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export default async function FoodPage({
  searchParams,
}: {
  searchParams: Promise<{ add?: string; meal?: string; tab?: string }>;
}) {
  const { user, profile } = await requireProfile();
  const params = await searchParams;
  const today = todayISO();

  const entries = getEntriesForDate(user.id, today);
  const weekEntries = getFoodEntries(user.id, isoDaysAgo(6), today);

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
  const goals = {
    calories,
    protein: profile.protein_goal ?? plan?.protein ?? 110,
    carbs: plan?.carbs ?? Math.round((calories * 0.45) / 4),
    fat: plan?.fat ?? Math.round((calories * 0.27) / 9),
  };

  const initialMeal = MEALS.includes(params.meal as MealType)
    ? (params.meal as MealType)
    : "breakfast";

  return (
    <FoodTracker
      entries={entries}
      weekEntries={weekEntries}
      goals={goals}
      initialAdd={params.add === "1"}
      initialMeal={initialMeal}
      initialTab={params.tab === "weekly" ? "weekly" : "today"}
    />
  );
}

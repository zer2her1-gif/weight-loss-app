export type Gender = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Goal = "lose" | "maintain" | "gain";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type WorkoutLevel = "beginner" | "intermediate";

export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface Profile {
  user_id: number;
  age: number | null;
  gender: Gender | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  activity_level: ActivityLevel | null;
  weekly_goal_kg: number | null;
  goal: Goal;
  daily_calorie_goal: number | null;
  protein_goal: number | null;
  water_goal_ml: number;
  weekly_workout_goal: number;
  dietary_restrictions: string[];
  food_preferences: string[];
  onboarded: number;
  updated_at: string | null;
}

export interface Food {
  id: number;
  user_id: number | null;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: string;
  cuisine: string;
  tags: string[];
}

export interface FoodEntry {
  id: number;
  user_id: number;
  date: string;
  meal_type: MealType;
  food_id: number | null;
  name: string;
  serving: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  created_at: string;
}

export interface WaterLog {
  id: number;
  user_id: number;
  date: string;
  amount_ml: number;
  created_at: string;
}

export interface WeightLog {
  id: number;
  user_id: number;
  date: string;
  weight_kg: number;
  note: string | null;
  created_at: string;
}

export interface Exercise {
  name: string;
  detail: string;
}

export interface WorkoutPlan {
  id: number;
  title: string;
  description: string;
  level: WorkoutLevel;
  duration_min: number;
  calories: number;
  category: string;
  focus: string;
  exercises: Exercise[];
}

export interface WorkoutLog {
  id: number;
  user_id: number;
  plan_id: number;
  date: string;
  duration_min: number;
  calories_burned: number;
  completed: number;
  created_at: string;
  plan_title?: string;
  plan_level?: WorkoutLevel;
  plan_category?: string;
}

export interface MealItem {
  foodId: number | null;
  name: string;
  serving: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface SavedMeal {
  id: number;
  user_id: number;
  name: string;
  description: string;
  meal_type: MealType;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  items: MealItem[];
  created_at: string;
}

export interface MealSuggestion {
  id: string;
  name: string;
  description: string;
  mealType: MealType;
  tags: string[];
  items: MealItem[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface PlanResult {
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  deficit: number;
  bmi: number;
  bmiCategory: string;
  targetBmi: number;
  warnings: string[];
  safeMin: number;
  clamped: boolean;
}

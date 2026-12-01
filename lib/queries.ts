import { db } from "./db";
import type {
  Food,
  FoodEntry,
  SavedMeal,
  WaterLog,
  WeightLog,
  WorkoutLog,
  WorkoutPlan,
} from "./types";
import { parseJSON } from "./utils";

export function getFoodEntries(userId: number, from: string, to: string): FoodEntry[] {
  return db
    .prepare(
      "SELECT * FROM food_entries WHERE user_id = ? AND date BETWEEN ? AND ? ORDER BY date ASC, id ASC"
    )
    .all(userId, from, to) as FoodEntry[];
}

export function getEntriesForDate(userId: number, date: string): FoodEntry[] {
  return db
    .prepare("SELECT * FROM food_entries WHERE user_id = ? AND date = ? ORDER BY id ASC")
    .all(userId, date) as FoodEntry[];
}

export function getDailyTotals(userId: number, from: string, to: string) {
  return db
    .prepare(
      `SELECT date,
              ROUND(SUM(calories), 1) AS calories,
              ROUND(SUM(protein), 1) AS protein,
              ROUND(SUM(carbs), 1) AS carbs,
              ROUND(SUM(fat), 1) AS fat
       FROM food_entries
       WHERE user_id = ? AND date BETWEEN ? AND ?
       GROUP BY date ORDER BY date ASC`
    )
    .all(userId, from, to) as {
    date: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }[];
}

export function getWaterLogs(userId: number, from: string, to: string): WaterLog[] {
  return db
    .prepare(
      "SELECT * FROM water_logs WHERE user_id = ? AND date BETWEEN ? AND ? ORDER BY id ASC"
    )
    .all(userId, from, to) as WaterLog[];
}

export function getWaterTotal(userId: number, date: string): number {
  const row = db
    .prepare("SELECT COALESCE(SUM(amount_ml), 0) AS total FROM water_logs WHERE user_id = ? AND date = ?")
    .get(userId, date) as { total: number };
  return row.total;
}

export function getWaterDaily(userId: number, from: string, to: string) {
  return db
    .prepare(
      `SELECT date, SUM(amount_ml) AS amount_ml FROM water_logs
       WHERE user_id = ? AND date BETWEEN ? AND ? GROUP BY date ORDER BY date ASC`
    )
    .all(userId, from, to) as { date: string; amount_ml: number }[];
}

export function getWeightLogs(userId: number, limit = 120): WeightLog[] {
  return db
    .prepare("SELECT * FROM weight_logs WHERE user_id = ? ORDER BY date DESC LIMIT ?")
    .all(userId, limit) as WeightLog[];
}

export function getLatestWeight(userId: number): WeightLog | null {
  return (db
    .prepare("SELECT * FROM weight_logs WHERE user_id = ? ORDER BY date DESC LIMIT 1")
    .get(userId) as WeightLog | undefined) ?? null;
}

export function getWorkoutPlans(): WorkoutPlan[] {
  const rows = db.prepare("SELECT * FROM workout_plans ORDER BY id ASC").all() as (Omit<
    WorkoutPlan,
    "exercises"
  > & { exercises: string })[];
  return rows.map((row) => ({
    ...row,
    exercises: parseJSON(row.exercises, []),
  }));
}

export function getWorkoutLogs(userId: number, from: string, to: string): WorkoutLog[] {
  return db
    .prepare(
      `SELECT wl.*, wp.title AS plan_title, wp.level AS plan_level, wp.category AS plan_category
       FROM workout_logs wl JOIN workout_plans wp ON wp.id = wl.plan_id
       WHERE wl.user_id = ? AND wl.date BETWEEN ? AND ?
       ORDER BY wl.date DESC, wl.id DESC`
    )
    .all(userId, from, to) as WorkoutLog[];
}

export function getStepLogs(
  userId: number,
  from: string,
  to: string
): { date: string; steps: number }[] {
  return db
    .prepare(
      "SELECT date, steps FROM step_logs WHERE user_id = ? AND date BETWEEN ? AND ? ORDER BY date ASC"
    )
    .all(userId, from, to) as { date: string; steps: number }[];
}

export function getStepsForDate(userId: number, date: string): number {
  const row = db
    .prepare("SELECT steps FROM step_logs WHERE user_id = ? AND date = ?")
    .get(userId, date) as { steps: number } | undefined;
  return row?.steps ?? 0;
}

export function getSavedMeals(userId: number): SavedMeal[] {
  const rows = db
    .prepare("SELECT * FROM saved_meals WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as (Omit<SavedMeal, "items"> & { items: string })[];
  return rows.map((row) => ({ ...row, items: parseJSON(row.items, []) }));
}

export function searchFoods(query: string, userId: number, limit = 24): Food[] {
  const q = `%${query.trim()}%`;
  const rows = db
    .prepare(
      `SELECT * FROM foods
       WHERE (user_id IS NULL OR user_id = ?) AND (name LIKE ? OR category LIKE ?)
       ORDER BY CASE WHEN user_id = ? THEN 0 ELSE 1 END, name ASC
       LIMIT ?`
    )
    .all(userId, q, q, userId, limit) as (Omit<Food, "tags"> & { tags: string })[];
  return rows.map((row) => ({ ...row, tags: parseJSON(row.tags, []) }));
}

export function getFoodById(id: number): Food | null {
  const row = db.prepare("SELECT * FROM foods WHERE id = ?").get(id) as
    | (Omit<Food, "tags"> & { tags: string })
    | undefined;
  return row ? { ...row, tags: parseJSON(row.tags, []) } : null;
}

export function getGlobalFoods(): Food[] {
  const rows = db
    .prepare("SELECT * FROM foods WHERE user_id IS NULL ORDER BY name ASC")
    .all() as (Omit<Food, "tags"> & { tags: string })[];
  return rows.map((row) => ({ ...row, tags: parseJSON(row.tags, []) }));
}

export function getLoggedDates(userId: number, limit = 60): string[] {
  const rows = db
    .prepare(
      `SELECT DISTINCT date FROM (
         SELECT date FROM food_entries WHERE user_id = ?
         UNION SELECT date FROM water_logs WHERE user_id = ?
         UNION SELECT date FROM workout_logs WHERE user_id = ?
       ) ORDER BY date DESC LIMIT ?`
    )
    .all(userId, userId, userId, limit) as { date: string }[];
  return rows.map((row) => row.date);
}

export function getDashboardCounts(userId: number, date: string) {
  const entries = db
    .prepare(
      `SELECT COUNT(*) AS n, COALESCE(SUM(calories),0) AS calories,
              COALESCE(SUM(protein),0) AS protein, COALESCE(SUM(carbs),0) AS carbs,
              COALESCE(SUM(fat),0) AS fat
       FROM food_entries WHERE user_id = ? AND date = ?`
    )
    .get(userId, date) as {
    n: number;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  const workouts = db
    .prepare(
      `SELECT COUNT(*) AS n, COALESCE(SUM(calories_burned),0) AS burned,
              COALESCE(SUM(duration_min),0) AS minutes
       FROM workout_logs WHERE user_id = ? AND date = ?`
    )
    .get(userId, date) as { n: number; burned: number; minutes: number };
  return { entries, workouts };
}

import type { ActivityLevel, Gender, Goal, PlanResult } from "./types";
import { clamp, round } from "./utils";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary — little exercise",
  light: "Lightly active — 1–2 days/week",
  moderate: "Moderately active — 3–4 days/week",
  active: "Active — 5–6 days/week",
  very_active: "Very active — daily training",
};

export const WEEKLY_GOALS = [
  { value: 0.25, label: "0.25 kg / week", note: "Slow and steady" },
  { value: 0.5, label: "0.5 kg / week", note: "Recommended" },
  { value: 0.75, label: "0.75 kg / week", note: "Ambitious" },
  { value: 1, label: "1 kg / week", note: "Upper limit" },
] as const;

export function calculateBMR(input: {
  gender: Gender;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  if (input.gender === "male") return base + 5;
  if (input.gender === "female") return base - 161;
  return base - 78;
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0;
  const m = heightCm / 100;
  return round(weightKg / (m * m), 1);
}

export function bmiCategory(bmi: number): string {
  if (bmi <= 0) return "Not enough data";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy range";
  if (bmi < 30) return "Overweight";
  return "Obesity range";
}

export function safeCalorieFloor(gender: Gender): number {
  if (gender === "male") return 1500;
  if (gender === "female") return 1200;
  return 1350;
}

export interface PlanInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  weeklyGoalKg: number;
  goal: Goal;
}

export function calculatePlan(input: PlanInput): PlanResult {
  const bmr = Math.round(
    calculateBMR({
      gender: input.gender,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      age: input.age,
    })
  );
  const tdee = Math.round(bmr * ACTIVITY_FACTORS[input.activityLevel]);
  const requestedDeficit = Math.round((input.weeklyGoalKg * 7700) / 7);
  const deficit =
    input.goal === "lose"
      ? Math.min(requestedDeficit, 1000)
      : input.goal === "gain"
        ? -300
        : 0;

  const rawCalories = Math.round((tdee - deficit) / 10) * 10;
  const floor = safeCalorieFloor(input.gender);
  const calories = Math.max(rawCalories, floor);
  const clamped = rawCalories < floor;

  const protein = Math.round(
    clamp(1.6 * input.weightKg, 60, Math.min(200, (calories * 0.4) / 4))
  );
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const waterMl = Math.round(clamp(input.weightKg * 35, 2000, 4000) / 50) * 50;

  const bmi = calculateBMI(input.weightKg, input.heightCm);
  const targetBmi = calculateBMI(input.targetWeightKg, input.heightCm);
  const warnings: string[] = [];

  if (input.age < 18) {
    warnings.push(
      "This app is designed for adults. If you are under 18, please speak with a doctor or registered dietitian before changing your diet."
    );
  }
  if (targetBmi > 0 && targetBmi < 18.5) {
    warnings.push(
      "Your target weight falls below a healthy BMI range (18.5–24.9). Consider choosing a higher target with guidance from a healthcare professional."
    );
  }
  if (input.goal === "lose" && input.weeklyGoalKg > 0.75) {
    warnings.push(
      "A loss of more than 0.75 kg per week is difficult to sustain and may lead to muscle loss. 0.25–0.5 kg per week is usually safer."
    );
  }
  if (input.goal === "lose" && input.targetWeightKg >= input.weightKg) {
    warnings.push(
      "Your target weight is not below your current weight, so a calorie deficit is not needed. Set a lower target to lose weight."
    );
  }
  if (clamped) {
    warnings.push(
      `We raised your daily target to ${floor} kcal, the lowest we recommend without medical supervision. A very low intake can be unsafe.`
    );
  }
  if (input.goal === "lose" && calories - bmr < 0) {
    warnings.push(
      "Your calorie target is below your estimated resting needs. Speak with a professional if you feel tired, dizzy, or unwell."
    );
  }

  return {
    bmr,
    tdee,
    calories,
    protein,
    carbs,
    fat,
    waterMl,
    deficit: tdee - calories,
    bmi,
    bmiCategory: bmiCategory(bmi),
    targetBmi,
    warnings,
    safeMin: floor,
    clamped,
  };
}

/** Simple least-squares slope in kg per week over the supplied logs (sorted ascending). */
export function weeklyTrend(
  logs: { date: string; weight_kg: number }[]
): number | null {
  if (logs.length < 2) return null;
  const points = logs.slice(-14);
  const start = new Date(points[0].date + "T00:00:00").getTime();
  const xs = points.map(
    (p) => (new Date(p.date + "T00:00:00").getTime() - start) / 86400000
  );
  const ys = points.map((p) => p.weight_kg);
  const n = points.length;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  if (den === 0) return null;
  const perDay = num / den;
  return round(perDay * 7, 2);
}

export function projectGoal(
  currentKg: number,
  targetKg: number,
  weeklyChange: number | null
): { weeks: number; date: Date } | null {
  if (!weeklyChange || weeklyChange >= -0.05) return null;
  if (targetKg >= currentKg) return null;
  const weeks = Math.ceil((currentKg - targetKg) / -weeklyChange);
  if (weeks <= 0 || weeks > 520) return null;
  const date = new Date();
  date.setDate(date.getDate() + weeks * 7);
  return { weeks, date };
}

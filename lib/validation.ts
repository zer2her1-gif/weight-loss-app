import { z } from "zod";

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password").max(72),
});

export const profileMetricsSchema = z.object({
  age: z.coerce.number().int().min(13, "Age must be 13 or above").max(100),
  gender: z.enum(["male", "female", "other"]),
  heightCm: z.coerce.number().min(120, "Height looks too low").max(250, "Height looks too high"),
  weightKg: z.coerce.number().min(30, "Weight looks too low").max(350, "Weight looks too high"),
  targetWeightKg: z.coerce
    .number()
    .min(30, "Target weight looks too low")
    .max(350, "Target weight looks too high"),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  weeklyGoalKg: z.coerce.number().min(0.25).max(1),
  goal: z.enum(["lose", "maintain", "gain"]),
});

export const onboardingSchema = profileMetricsSchema
  .extend({
    dietaryRestrictions: z.array(z.string()).max(10).default([]),
    foodPreferences: z.array(z.string()).max(10).default([]),
  })
  .refine((data) => data.goal !== "lose" || data.targetWeightKg < data.weightKg, {
    message: "Your target weight should be lower than your current weight for a weight-loss goal",
    path: ["targetWeightKg"],
  });

export const updateProfileSchema = onboardingSchema.and(
  z.object({
    weeklyWorkoutGoal: z.coerce.number().int().min(1).max(7),
    name: z.string().trim().min(2).max(80),
  })
);

export const foodEntrySchema = z.object({
  date: dateString,
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  foodId: z.coerce.number().int().positive().nullable().optional(),
  name: z.string().trim().min(1, "Enter a food name").max(80),
  serving: z.string().trim().min(1).max(60).default("1 serving"),
  quantity: z.coerce.number().min(0.25, "Minimum quantity is 0.25").max(20),
  calories: z.coerce.number().min(0).max(5000),
  protein: z.coerce.number().min(0).max(500),
  carbs: z.coerce.number().min(0).max(500),
  fat: z.coerce.number().min(0).max(500),
});

export const foodEntryUpdateSchema = z.object({
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]).optional(),
  quantity: z.coerce.number().min(0.25).max(20).optional(),
  calories: z.coerce.number().min(0).max(5000).optional(),
  protein: z.coerce.number().min(0).max(500).optional(),
  carbs: z.coerce.number().min(0).max(500).optional(),
  fat: z.coerce.number().min(0).max(500).optional(),
});

export const waterSchema = z.object({
  date: dateString,
  amountMl: z.coerce.number().int().min(50, "Add at least 50 ml").max(5000),
});

export const weightSchema = z.object({
  date: dateString,
  weightKg: z.coerce.number().min(25, "Weight looks too low").max(400),
  note: z.string().trim().max(200).optional().nullable(),
});

export const workoutLogSchema = z.object({
  planId: z.coerce.number().int().positive(),
  date: dateString,
});

export const stepLogSchema = z.object({
  date: dateString,
  steps: z.coerce.number().int().min(0).max(150000),
});

export const savedMealSchema = z.object({
  name: z.string().trim().min(1, "Give this meal a name").max(80),
  description: z.string().trim().max(300).default(""),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  items: z
    .array(
      z.object({
        foodId: z.number().nullable().optional(),
        name: z.string().min(1).max(80),
        serving: z.string().min(1).max(60),
        quantity: z.number().min(0.1).max(30),
        calories: z.number().min(0).max(5000),
        protein: z.number().min(0).max(500),
        carbs: z.number().min(0).max(500),
        fat: z.number().min(0).max(500),
      })
    )
    .min(1)
    .max(20),
});

export const mealAddSchema = z.object({
  date: dateString,
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  items: savedMealSchema.shape.items,
});

export const mealGenerateSchema = z.object({
  ingredients: z.array(z.string()).max(12).default([]),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(72),
});

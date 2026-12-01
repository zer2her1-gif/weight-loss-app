import { MEAL_TEMPLATES, type MealTemplate } from "./seed-data";
import type { Food, MealSuggestion, Profile } from "./types";
import { clamp, round } from "./utils";
import { getGlobalFoods } from "./queries";

const SLOTS: { type: "breakfast" | "lunch" | "dinner" | "snack"; share: number }[] = [
  { type: "breakfast", share: 0.25 },
  { type: "lunch", share: 0.32 },
  { type: "dinner", share: 0.32 },
  { type: "snack", share: 0.11 },
];

function violatesRestriction(food: Food, restriction: string): boolean {
  const tags = food.tags;
  switch (restriction) {
    case "vegetarian":
      return tags.includes("meat") || tags.includes("seafood");
    case "vegan":
      return !tags.includes("vegan");
    case "gluten-free":
      return tags.includes("gluten");
    case "dairy-free":
      return tags.includes("dairy");
    case "no-beef":
      return tags.includes("beef");
    case "no-seafood":
      return tags.includes("seafood");
    case "nut-free":
      return tags.includes("nuts");
    default:
      return false;
  }
}

function templateAllowed(
  template: MealTemplate,
  foods: Map<string, Food>,
  restrictions: string[]
): boolean {
  for (const item of template.items) {
    const food = foods.get(item.food);
    if (!food) return false;
    for (const restriction of restrictions) {
      if (violatesRestriction(food, restriction)) return false;
    }
  }
  return true;
}

function scoreTemplate(
  template: MealTemplate,
  preferences: string[],
  targetCalories: number,
  baseCalories: number
): number {
  let score = 0;
  for (const pref of preferences) {
    if (pref === "vegetarian") {
      if (template.tags.includes("vegetarian")) score += 2;
    } else if (pref === "low-carb") {
      if (template.tags.includes("low-carb")) score += 2;
    } else if (template.tags.includes(pref)) {
      score += 2;
    }
  }
  score -= Math.abs(baseCalories - targetCalories) / 150;
  return score;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function generateMealPlan(
  profile: Profile,
  options: { ingredients?: string[]; nonce?: number } = {}
): MealSuggestion[] {
  const foods = new Map(getGlobalFoods().map((food) => [food.name, food]));
  const restrictions = profile.dietary_restrictions ?? [];
  const preferences = profile.food_preferences ?? [];
  const ingredients = (options.ingredients ?? []).map((i) => i.toLowerCase());
  const target = profile.daily_calorie_goal ?? 1800;
  const nonce = options.nonce ?? Date.now();
  const suggestions: MealSuggestion[] = [];

  SLOTS.forEach((slot, index) => {
    const slotTarget = target * slot.share;
    let candidates = MEAL_TEMPLATES.filter(
      (t) => t.mealType === slot.type && templateAllowed(t, foods, restrictions)
    );

    if (ingredients.length > 0) {
      const matched = candidates.filter((t) =>
        t.ingredients.some((ingredient) => ingredients.includes(ingredient))
      );
      if (matched.length > 0) candidates = matched;
    }

    if (restrictions.includes("low-carb")) {
      const lowCarb = candidates.filter((t) => {
        const carbs = t.items.reduce((sum, item) => {
          const food = foods.get(item.food);
          return sum + (food ? food.carbs * item.qty : 0);
        }, 0);
        return t.tags.includes("low-carb") || carbs <= 45;
      });
      if (lowCarb.length > 0) candidates = lowCarb;
    }

    if (candidates.length === 0) {
      candidates = MEAL_TEMPLATES.filter(
        (t) => t.mealType === slot.type && templateAllowed(t, foods, restrictions)
      );
    }
    if (candidates.length === 0) {
      candidates = MEAL_TEMPLATES.filter((t) => t.mealType === slot.type);
    }

    const scored = candidates
      .map((template) => {
        const baseCalories = template.items.reduce((sum, item) => {
          const food = foods.get(item.food);
          return sum + (food ? food.calories * item.qty : 0);
        }, 0);
        return {
          template,
          baseCalories,
          score: scoreTemplate(template, preferences, slotTarget, baseCalories) + Math.random() * 1.5,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const chosen = scored.length > 0 ? pick(scored) : null;
    if (!chosen) return;

    const factor = clamp(slotTarget / Math.max(chosen.baseCalories, 1), 0.6, 1.6);
    const items = chosen.template.items
      .map((item) => {
        const food = foods.get(item.food);
        if (!food) return null;
        const quantity = Math.max(0.25, round(item.qty * factor * 4) / 4);
        return {
          foodId: food.id,
          name: food.name,
          serving: food.serving,
          quantity,
          calories: round(food.calories * quantity, 1),
          protein: round(food.protein * quantity, 1),
          carbs: round(food.carbs * quantity, 1),
          fat: round(food.fat * quantity, 1),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (items.length === 0) return;

    suggestions.push({
      id: `${chosen.template.id}-${nonce}-${index}`,
      name: chosen.template.name,
      description: chosen.template.description,
      mealType: slot.type,
      tags: chosen.template.tags,
      items,
      calories: round(items.reduce((sum, item) => sum + item.calories, 0), 0),
      protein: round(items.reduce((sum, item) => sum + item.protein, 0), 1),
      carbs: round(items.reduce((sum, item) => sum + item.carbs, 0), 1),
      fat: round(items.reduce((sum, item) => sum + item.fat, 0), 1),
    });
  });

  return suggestions;
}

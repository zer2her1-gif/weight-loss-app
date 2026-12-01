import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, subDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function isoDaysAgo(days: number): string {
  return format(subDays(new Date(), days), "yyyy-MM-dd");
}

export function fmtDate(iso: string, pattern = "EEE, d MMM"): string {
  try {
    return format(parseISO(iso), pattern);
  } catch {
    return iso;
  }
}

export function fmtNumber(value: number, digits = 0): string {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function round(value: number, digits = 0): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function parseJSON<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export const MEAL_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snacks",
};

export const RESTRICTIONS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "gluten-free", label: "Gluten free" },
  { id: "dairy-free", label: "Dairy free" },
  { id: "no-beef", label: "No beef" },
  { id: "no-seafood", label: "No seafood" },
  { id: "nut-free", label: "Nut free" },
  { id: "low-carb", label: "Low carb" },
] as const;

export const PREFERENCES = [
  { id: "high-protein", label: "High protein" },
  { id: "pakistani", label: "Pakistani favourites" },
  { id: "quick", label: "Quick & easy" },
  { id: "budget", label: "Budget friendly" },
  { id: "vegetarian", label: "Vegetarian friendly" },
  { id: "low-carb", label: "Low carb" },
] as const;

export const INGREDIENTS = [
  "chicken",
  "daal",
  "rice",
  "roti",
  "eggs",
  "yogurt",
  "vegetables",
  "fish",
  "paneer",
  "chana",
] as const;

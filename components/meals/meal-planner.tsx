"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChefHat,
  Coffee,
  Cookie,
  Moon,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input, Label, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { cn, fmtNumber, INGREDIENTS, MEAL_LABELS, PREFERENCES, RESTRICTIONS, todayISO } from "@/lib/utils";
import type { MealItem, MealSuggestion, MealType, SavedMeal } from "@/lib/types";

const MEAL_ICONS = { breakfast: Coffee, lunch: Sun, dinner: Moon, snack: Cookie };
const MEAL_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

interface AddTarget {
  title: string;
  items: MealItem[];
  mealType: MealType;
}

export function MealPlanner({
  calories,
  proteinGoal,
  carbsGoal,
  fatGoal,
  restrictions,
  preferences,
  initialMeals,
  savedMeals,
}: {
  calories: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  restrictions: string[];
  preferences: string[];
  initialMeals: MealSuggestion[];
  savedMeals: SavedMeal[];
}) {
  const router = useRouter();
  const today = todayISO();
  const [meals, setMeals] = useState(initialMeals);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [addTarget, setAddTarget] = useState<AddTarget | null>(null);
  const [addMeal, setAddMeal] = useState<MealType>("breakfast");
  const [addDate, setAddDate] = useState(today);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<SavedMeal | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const totalPlanCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);

  function toggleIngredient(value: string) {
    setIngredients((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    );
  }

  async function generate() {
    setGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/meals/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Could not generate meals.");
        return;
      }
      setMeals(payload.data.meals as MealSuggestion[]);
      toast.success("Fresh meal ideas generated");
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function saveMeal(meal: MealSuggestion) {
    setSavingId(meal.id);
    try {
      const response = await fetch("/api/meals/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: meal.name,
          description: meal.description,
          mealType: meal.mealType,
          items: meal.items,
        }),
      });
      if (!response.ok) {
        const payload = await response.json();
        toast.error(payload.error ?? "Could not save this meal.");
        return;
      }
      toast.success("Meal saved — find it in your saved meals");
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setSavingId(null);
    }
  }

  function openAdd(target: AddTarget) {
    setAddTarget(target);
    setAddMeal(target.mealType);
    setAddDate(today);
  }

  async function confirmAdd() {
    if (!addTarget) return;
    setAdding(true);
    try {
      const response = await fetch("/api/meals/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: addDate, mealType: addMeal, items: addTarget.items }),
      });
      if (!response.ok) {
        const payload = await response.json();
        toast.error(payload.error ?? "Could not add this meal.");
        return;
      }
      toast.success(`Added to ${MEAL_LABELS[addMeal].toLowerCase()}`);
      setAddTarget(null);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const response = await fetch(`/api/meals/saved/${deleting.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not delete this saved meal.");
        return;
      }
      toast.success("Saved meal removed");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Meal planning"
        title="Meals that fit your day"
        description={`Balanced ideas built around your ${fmtNumber(calories)} kcal target and the food you actually enjoy.`}
        actions={
          <Button onClick={generate} loading={generating}>
            <RefreshCw className={cn("h-4 w-4", generating && "animate-spin")} /> Regenerate
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">
                What&apos;s in your kitchen?
              </h3>
              <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
                Pick ingredients to prioritise, then regenerate. Leave blank for all ideas.
              </p>
            </div>
            <ChefHat className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {INGREDIENTS.map((ingredient) => (
              <button
                key={ingredient}
                type="button"
                onClick={() => toggleIngredient(ingredient)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition",
                  ingredients.includes(ingredient)
                    ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-200"
                    : "border-ink-200 text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/[0.05]"
                )}
              >
                {ingredient}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={generate} loading={generating}>
              <Sparkles className="h-3.5 w-3.5" /> Generate ideas
            </Button>
            {ingredients.length > 0 ? (
              <Button size="sm" variant="ghost" onClick={() => setIngredients([])}>
                Clear filters
              </Button>
            ) : null}
          </div>

          {error ? (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="h-4 w-4" /> {error}
            </p>
          ) : null}
        </Card>

        <Card className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-300">
            Your plan
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-ink-950 dark:text-white">
            {fmtNumber(totalPlanCalories)}
            <span className="ml-1 text-[11px] font-medium text-ink-400">/ {fmtNumber(calories)} kcal</span>
          </p>
          <p className="mt-1 text-[11px] text-ink-400">
            {meals.length} meals · {Math.round((totalPlanCalories / calories) * 100)}% of your target
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Protein", value: meals.reduce((sum, meal) => sum + meal.protein, 0), goal: proteinGoal },
              { label: "Carbs", value: meals.reduce((sum, meal) => sum + meal.carbs, 0), goal: carbsGoal },
              { label: "Fat", value: meals.reduce((sum, meal) => sum + meal.fat, 0), goal: fatGoal },
            ].map((macro) => (
              <div key={macro.label} className="rounded-xl bg-ink-50/70 px-2 py-2.5 dark:bg-white/[0.03]">
                <p className="text-[10px] font-medium text-ink-400">{macro.label}</p>
                <p className="text-[13px] font-bold text-ink-950 dark:text-white">
                  {Math.round(macro.value)}g
                </p>
                <p className="text-[9px] text-ink-400">of {macro.goal}g</p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-ink-100 pt-3 dark:border-white/[0.06]">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Preferences</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {preferences.length === 0 && restrictions.length === 0 ? (
                <span className="text-[11px] text-ink-400">No filters set</span>
              ) : (
                <>
                  {restrictions.map((item) => (
                    <Badge key={item} tone="rose">
                      {RESTRICTIONS.find((r) => r.id === item)?.label ?? item}
                    </Badge>
                  ))}
                  {preferences.map((item) => (
                    <Badge key={item} tone="brand">
                      {PREFERENCES.find((p) => p.id === item)?.label ?? item}
                    </Badge>
                  ))}
                </>
              )}
            </div>
            <Link
              href="/profile#preferences"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              Edit preferences <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </Card>
      </div>

      <div>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">
              Today&apos;s suggestions
            </h2>
            <p className="text-[12px] text-ink-500 dark:text-ink-300">
              Portions are scaled toward your target — estimates, not rules.
            </p>
          </div>
          {ingredients.length > 0 ? (
            <Badge tone="brand">
              Using {ingredients.length} ingredient filter{ingredients.length === 1 ? "" : "s"}
            </Badge>
          ) : null}
        </div>

        {generating ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : meals.length === 0 ? (
          <Card className="p-5">
            <EmptyState
              icon={<ChefHat className="h-5 w-5" />}
              title="No meal ideas yet"
              description="Generate a fresh set of balanced meals based on your targets."
              action={
                <Button size="sm" onClick={generate}>
                  <Sparkles className="h-4 w-4" /> Generate ideas
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {meals.map((meal) => {
              const Icon = MEAL_ICONS[meal.mealType];
              return (
                <Card
                  key={meal.id}
                  className="flex flex-col overflow-hidden transition duration-300 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-3 p-5 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                          {MEAL_LABELS[meal.mealType]}
                        </p>
                        <h3 className="mt-0.5 font-display text-[15px] font-bold leading-snug text-ink-950 dark:text-white">
                          {meal.name}
                        </h3>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-ink-50 px-2.5 py-1 text-[11px] font-bold text-ink-700 dark:bg-white/[0.06] dark:text-ink-100">
                      {Math.round(meal.calories)} kcal
                    </span>
                  </div>

                  <p className="px-5 text-[12px] leading-relaxed text-ink-500 dark:text-ink-300">
                    {meal.description}
                  </p>

                  <ul className="mx-5 mt-3 space-y-1.5 rounded-xl bg-ink-50/60 p-3 dark:bg-white/[0.03]">
                    {meal.items.map((item, index) => (
                      <li
                        key={`${meal.id}-${index}`}
                        className="flex items-start justify-between gap-2 text-[11px]"
                      >
                        <span className="min-w-0 text-ink-600 dark:text-ink-300">
                          {item.name}{" "}
                          <span className="text-ink-400">
                            × {item.quantity} ({item.serving})
                          </span>
                        </span>
                        <span className="shrink-0 font-medium text-ink-700 dark:text-ink-200">
                          {Math.round(item.calories)} kcal
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 text-[10px] font-medium text-ink-400">
                    <span>P {Math.round(meal.protein)}g</span>
                    <span>C {Math.round(meal.carbs)}g</span>
                    <span>F {Math.round(meal.fat)}g</span>
                    <span className="ml-auto">{Math.round((meal.calories / calories) * 100)}% of target</span>
                  </div>

                  <div className="mt-auto flex gap-2 border-t border-ink-100 p-4 dark:border-white/[0.06]">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => saveMeal(meal)}
                      loading={savingId === meal.id}
                    >
                      <Bookmark className="h-3.5 w-3.5" /> Save
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        openAdd({ title: meal.name, items: meal.items, mealType: meal.mealType })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> Add to log
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <div className="mb-3">
          <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">Saved meals</h2>
          <p className="text-[12px] text-ink-500 dark:text-ink-300">
            Your own quick picks — add them to any day in one step.
          </p>
        </div>

        {savedMeals.length === 0 ? (
          <Card className="p-5">
            <EmptyState
              icon={<Bookmark className="h-5 w-5" />}
              title="No saved meals yet"
              description="Save a suggestion above and it will appear here for busy days."
            />
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedMeals.map((meal) => (
              <Card key={meal.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
                      {MEAL_LABELS[meal.meal_type]}
                    </p>
                    <h3 className="mt-0.5 text-[13px] font-semibold leading-snug text-ink-950 dark:text-white">
                      {meal.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleting(meal)}
                    aria-label={`Delete ${meal.name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {meal.description ? (
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
                    {meal.description}
                  </p>
                ) : null}
                <p className="mt-2 text-[11px] text-ink-400">
                  {Math.round(meal.calories)} kcal · P {Math.round(meal.protein)}g · C{" "}
                  {Math.round(meal.carbs)}g · F {Math.round(meal.fat)}g
                </p>
                <Button
                  variant="soft"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() =>
                    openAdd({
                      title: meal.name,
                      items: meal.items,
                      mealType: meal.meal_type,
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add to log
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <HealthDisclaimer />

      <Modal
        open={Boolean(addTarget)}
        onClose={() => setAddTarget(null)}
        title="Add meal to your log"
        description={addTarget ? `${addTarget.title} · ${Math.round(addTarget.items.reduce((s, i) => s + i.calories, 0))} kcal` : undefined}
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="add-meal-type">Meal</Label>
            <Select
              id="add-meal-type"
              value={addMeal}
              onChange={(event) => setAddMeal(event.target.value as MealType)}
            >
              {MEAL_ORDER.map((meal) => (
                <option key={meal} value={meal}>
                  {MEAL_LABELS[meal]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="add-meal-date">Date</Label>
            <Input
              id="add-meal-date"
              type="date"
              max={today}
              value={addDate}
              onChange={(event) => setAddDate(event.target.value)}
            />
            <p className="mt-1.5 text-[11px] text-ink-400">
              This adds {addTarget?.items.length ?? 0} item
              {addTarget?.items.length === 1 ? "" : "s"} to your food log.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={() => setAddTarget(null)} disabled={adding}>
              Cancel
            </Button>
            <Button onClick={confirmAdd} loading={adding}>
              <Check className="h-4 w-4" /> Add to {MEAL_LABELS[addMeal].toLowerCase()}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete saved meal?"
        description={
          deleting
            ? `“${deleting.name}” will be removed from your saved meals. This does not affect food already logged.`
            : ""
        }
        confirmLabel="Delete meal"
      />

    </div>
  );
}

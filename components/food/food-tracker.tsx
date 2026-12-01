"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Coffee,
  Cookie,
  Flame,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  UtensilsCrossed,
  Check,
  Minus,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, FieldError } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProgressRing, ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CalorieChart } from "@/components/charts/calorie-chart";
import { cn, fmtDate, fmtNumber, isoDaysAgo, MEAL_LABELS, round, todayISO } from "@/lib/utils";
import type { Food, FoodEntry, MealType } from "@/lib/types";

const MEAL_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];
const MEAL_ICONS = { breakfast: Coffee, lunch: Sun, dinner: Moon, snack: Cookie };
const MEAL_TONES: Record<MealType, string> = {
  breakfast: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
  lunch: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
  dinner: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
  snack: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
};

interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface CustomForm {
  name: string;
  serving: string;
  quantity: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
}

const EMPTY_CUSTOM: CustomForm = {
  name: "",
  serving: "1 serving",
  quantity: "1",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
};

function groupByMeal(entries: FoodEntry[]) {
  return MEAL_ORDER.map((meal) => ({
    meal,
    items: entries.filter((entry) => entry.meal_type === meal),
  }));
}

export function FoodTracker({
  entries,
  weekEntries,
  goals,
  initialAdd = false,
  initialMeal = "breakfast",
  initialTab = "today",
}: {
  entries: FoodEntry[];
  weekEntries: FoodEntry[];
  goals: Goals;
  initialAdd?: boolean;
  initialMeal?: MealType;
  initialTab?: "today" | "weekly";
}) {
  const router = useRouter();
  const today = todayISO();
  const [tab, setTab] = useState<"today" | "weekly">(initialTab);
  const [addOpen, setAddOpen] = useState(initialAdd);
  const [addTab, setAddTab] = useState<"search" | "custom">("search");
  const [mealType, setMealType] = useState<MealType>(initialMeal);
  const [entryDate, setEntryDate] = useState(today);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Food[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [custom, setCustom] = useState<CustomForm>(EMPTY_CUSTOM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<FoodEntry | null>(null);
  const [editMeal, setEditMeal] = useState<MealType>("breakfast");
  const [editQuantity, setEditQuantity] = useState("1");
  const [editCustom, setEditCustom] = useState<CustomForm>(EMPTY_CUSTOM);
  const [editSaving, setEditSaving] = useState(false);
  const [deleting, setDeleting] = useState<FoodEntry | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Client-side navigation can update the query string without remounting this
  // component, so react to the page's initial state props as they change.
  useEffect(() => {
    if (initialAdd) {
      setMealType(initialMeal);
      setEntryDate(today);
      setAddOpen(true);
    }
  }, [initialAdd, initialMeal, today]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const totals = useMemo(
    () =>
      entries.reduce(
        (acc, entry) => ({
          calories: acc.calories + entry.calories,
          protein: acc.protein + entry.protein,
          carbs: acc.carbs + entry.carbs,
          fat: acc.fat + entry.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [entries]
  );

  const remaining = Math.round(goals.calories - totals.calories);

  useEffect(() => {
    if (!addOpen) return;
    const trimmed = query.trim();
    if (searchTimer.current) clearTimeout(searchTimer.current);
    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/foods?q=${encodeURIComponent(trimmed)}`);
        if (response.ok) {
          const payload = await response.json();
          setResults(payload.data.foods as Food[]);
        }
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [query, addOpen]);

  function openAdd(meal: MealType = "breakfast") {
    setMealType(meal);
    setEntryDate(today);
    setAddTab("search");
    setSelected(null);
    setQuery("");
    setQuantity("1");
    setCustom(EMPTY_CUSTOM);
    setFormError(null);
    setFieldErrors({});
    setAddOpen(true);
  }

  function closeAdd() {
    setAddOpen(false);
    if (initialAdd) {
      router.replace("/food", { scroll: false });
    }
  }

  const selectedPer = selected
    ? {
        calories: selected.calories,
        protein: selected.protein,
        carbs: selected.carbs,
        fat: selected.fat,
      }
    : {
        calories: Number(custom.calories) || 0,
        protein: Number(custom.protein) || 0,
        carbs: Number(custom.carbs) || 0,
        fat: Number(custom.fat) || 0,
      };

  const currentQuantity = Math.max(0.25, Number(quantity) || 0);
  const preview = {
    calories: selectedPer.calories * currentQuantity,
    protein: selectedPer.protein * currentQuantity,
    carbs: selectedPer.carbs * currentQuantity,
    fat: selectedPer.fat * currentQuantity,
  };

  function validateAdd(): boolean {
    const errors: Record<string, string> = {};
    if (addTab === "search") {
      if (!selected) errors.food = "Choose a food from the list";
    } else {
      if (!custom.name.trim()) errors.name = "Enter a food name";
      if (custom.serving.trim().length === 0) errors.serving = "Describe the serving";
      if (custom.calories === "" || Number(custom.calories) < 0)
        errors.calories = "Enter calories per serving";
    }
    if (!quantity || Number(quantity) < 0.25) errors.quantity = "Minimum quantity is 0.25";
    if (!entryDate || entryDate > today) errors.date = "Choose today or an earlier date";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submitAdd(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!validateAdd()) return;
    setSaving(true);

    try {
      const payload =
        addTab === "search" && selected
          ? {
              date: entryDate,
              mealType,
              foodId: selected.id,
              name: selected.name,
              serving: selected.serving,
              quantity: Number(quantity),
              calories: selected.calories,
              protein: selected.protein,
              carbs: selected.carbs,
              fat: selected.fat,
            }
          : {
              date: entryDate,
              mealType,
              name: custom.name.trim(),
              serving: custom.serving.trim() || "1 serving",
              quantity: Number(quantity),
              calories: Number(custom.calories) || 0,
              protein: Number(custom.protein) || 0,
              carbs: Number(custom.carbs) || 0,
              fat: Number(custom.fat) || 0,
            };

      const response = await fetch("/api/food-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error ?? "Could not add this food.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      toast.success(`${payload.name} added to ${MEAL_LABELS[mealType].toLowerCase()}`);
      setAddOpen(false);
      if (initialAdd) router.replace("/food", { scroll: false });
      router.refresh();
    } catch {
      setFormError("Could not connect. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(entry: FoodEntry) {
    setEditing(entry);
    setEditMeal(entry.meal_type);
    setEditQuantity(String(entry.quantity));
    const per = entry.quantity > 0 ? entry.quantity : 1;
    setEditCustom({
      name: entry.name,
      serving: entry.serving,
      quantity: String(entry.quantity),
      calories: String(round(entry.calories / per, 1)),
      protein: String(round(entry.protein / per, 1)),
      carbs: String(round(entry.carbs / per, 1)),
      fat: String(round(entry.fat / per, 1)),
    });
    setFieldErrors({});
    setFormError(null);
  }

  async function submitEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    if (Number(editQuantity) < 0.25) {
      setFieldErrors({ quantity: "Minimum quantity is 0.25" });
      return;
    }
    setEditSaving(true);
    setFormError(null);
    try {
      const body: Record<string, unknown> = {
        mealType: editMeal,
        quantity: Number(editQuantity),
      };
      if (editing.food_id === null) {
        body.calories = Number(editCustom.calories) || 0;
        body.protein = Number(editCustom.protein) || 0;
        body.carbs = Number(editCustom.carbs) || 0;
        body.fat = Number(editCustom.fat) || 0;
      }
      const response = await fetch(`/api/food-entries/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error ?? "Could not update this entry.");
        return;
      }
      toast.success("Food entry updated");
      setEditing(null);
      router.refresh();
    } catch {
      setFormError("Could not connect. Please try again.");
    } finally {
      setEditSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const response = await fetch(`/api/food-entries/${deleting.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        toast.error(data.error ?? "Could not delete this entry.");
        return;
      }
      toast.success("Food entry deleted");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = isoDaysAgo(6 - index);
      const dayEntries = weekEntries.filter((entry) => entry.date === date);
      return {
        date,
        entries: dayEntries,
        calories: dayEntries.reduce((sum, entry) => sum + entry.calories, 0),
        protein: dayEntries.reduce((sum, entry) => sum + entry.protein, 0),
        carbs: dayEntries.reduce((sum, entry) => sum + entry.carbs, 0),
        fat: dayEntries.reduce((sum, entry) => sum + entry.fat, 0),
      };
    });
  }, [weekEntries]);

  const daysWithData = weekDays.filter((day) => day.entries.length > 0);
  const weeklyAverage =
    daysWithData.length > 0
      ? Math.round(daysWithData.reduce((sum, day) => sum + day.calories, 0) / daysWithData.length)
      : 0;
  const chartData = weekDays.map((day) => ({
    date: day.date,
    calories: day.calories,
    goal: goals.calories,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Nutrition"
        title="Food log"
        description="Track what you eat without judgement. Estimates are here to guide you, not grade you."
        actions={
          <>
            <Link href="/meals">
              <Button variant="secondary">
                <UtensilsCrossed className="h-4 w-4" /> Meal ideas
              </Button>
            </Link>
            <Button onClick={() => openAdd("breakfast")}>
              <Plus className="h-4 w-4" /> Add food
            </Button>
          </>
        }
      />

      <div className="inline-flex rounded-xl border border-ink-100 bg-white p-1 dark:border-white/[0.07] dark:bg-white/[0.03]">
        {(
          [
            { id: "today", label: "Today" },
            { id: "weekly", label: "Weekly history" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-lg px-4 py-1.5 text-[12px] font-semibold transition",
              tab === item.id
                ? "bg-brand-600 text-white shadow-sm"
                : "text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "today" ? (
        <>
          <Card className="relative overflow-hidden p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-100/50 blur-3xl dark:bg-brand-500/10"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <ProgressRing
                value={totals.calories}
                max={goals.calories}
                size={128}
                stroke={11}
                color={remaining < 0 ? "#f59e0b" : "#2c9b6c"}
                label={`${Math.round(totals.calories)} of ${goals.calories} calories`}
              >
                <p className="text-[9px] font-medium uppercase tracking-wide text-ink-400">
                  {remaining < 0 ? "Over" : "Left"}
                </p>
                <p className="font-display text-[24px] font-extrabold leading-none text-ink-950 dark:text-white">
                  {Math.abs(remaining)}
                </p>
                <p className="text-[9px] text-ink-400">kcal</p>
              </ProgressRing>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">
                    {fmtDate(today, "EEEE, d MMMM")}
                  </h2>
                  <Badge tone={remaining < 0 ? "amber" : "brand"}>
                    <Flame className="h-3 w-3" />
                    {Math.round(totals.calories)} / {goals.calories} kcal
                  </Badge>
                </div>
                <p className="mt-1 text-[12px] text-ink-500 dark:text-ink-300">
                  {entries.length === 0
                    ? "Nothing logged yet — start with whatever you actually ate."
                    : `${entries.length} item${entries.length === 1 ? "" : "s"} logged across ${groupByMeal(entries).filter((group) => group.items.length > 0).length} meal${groupByMeal(entries).filter((group) => group.items.length > 0).length === 1 ? "" : "s"}.`}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { label: "Protein", value: totals.protein, goal: goals.protein, color: "#e11d48" },
                    { label: "Carbs", value: totals.carbs, goal: goals.carbs, color: "#0284c7" },
                    { label: "Fat", value: totals.fat, goal: goals.fat, color: "#7c3aed" },
                  ].map((macro) => (
                    <div key={macro.label} className="rounded-xl bg-ink-50/70 p-2.5 dark:bg-white/[0.03]">
                      <div className="flex items-baseline justify-between">
                        <p className="text-[10px] font-medium text-ink-400">{macro.label}</p>
                        <p className="text-[11px] font-semibold text-ink-800 dark:text-white">
                          {Math.round(macro.value)}g
                        </p>
                      </div>
                      <ProgressBar
                        value={macro.value}
                        max={macro.goal}
                        color={macro.color}
                        height={5}
                        className="mt-1.5"
                      />
                      <p className="mt-1 text-[9px] text-ink-400">of {macro.goal} g</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {groupByMeal(entries).map(({ meal, items }) => {
              const Icon = MEAL_ICONS[meal];
              const calories = items.reduce((sum, item) => sum + item.calories, 0);
              return (
                <Card key={meal} className="overflow-hidden">
                  <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3 dark:border-white/[0.06] sm:px-5">
                    <div
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl",
                        MEAL_TONES[meal]
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[14px] font-semibold text-ink-950 dark:text-white">
                        {MEAL_LABELS[meal]}
                      </h3>
                      <p className="text-[11px] text-ink-400">
                        {items.length === 0
                          ? "No items yet"
                          : `${items.length} item${items.length === 1 ? "" : "s"} · ${Math.round(calories)} kcal`}
                      </p>
                    </div>
                    <Button variant="soft" size="sm" onClick={() => openAdd(meal)}>
                      <Plus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </div>

                  {items.length === 0 ? (
                    <div className="px-5 py-4">
                      <p className="text-[12px] text-ink-400">
                        Nothing logged for {MEAL_LABELS[meal].toLowerCase()}.{" "}
                        <button
                          type="button"
                          onClick={() => openAdd(meal)}
                          className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
                        >
                          Add something
                        </button>
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-ink-100 dark:divide-white/[0.05]">
                      {items.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center gap-3 px-4 py-3 transition hover:bg-ink-50/50 dark:hover:bg-white/[0.02] sm:px-5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-ink-900 dark:text-white">
                              {entry.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-ink-400">
                              {entry.quantity} × {entry.serving} · P {Math.round(entry.protein)}g · C{" "}
                              {Math.round(entry.carbs)}g · F {Math.round(entry.fat)}g
                            </p>
                          </div>
                          <p className="shrink-0 text-[13px] font-semibold text-ink-800 dark:text-white">
                            {Math.round(entry.calories)}
                            <span className="ml-0.5 text-[9px] font-medium text-ink-400">kcal</span>
                          </p>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(entry)}
                              aria-label={`Edit ${entry.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-800 dark:hover:bg-white/10 dark:hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleting(entry)}
                              aria-label={`Delete ${entry.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-[11px] font-medium text-ink-400">7-day average</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-950 dark:text-white">
                {weeklyAverage}
                <span className="ml-1 text-[11px] font-medium text-ink-400">kcal</span>
              </p>
              <p className="mt-0.5 text-[10px] text-ink-400">Across {daysWithData.length} logged days</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-medium text-ink-400">Days logged</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-950 dark:text-white">
                {daysWithData.length}
                <span className="ml-1 text-[11px] font-medium text-ink-400">/ 7</span>
              </p>
              <p className="mt-0.5 text-[10px] text-ink-400">Consistency over perfection</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] font-medium text-ink-400">Average protein</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink-950 dark:text-white">
                {daysWithData.length > 0
                  ? Math.round(
                      daysWithData.reduce((sum, day) => sum + day.protein, 0) / daysWithData.length
                    )
                  : 0}
                <span className="ml-1 text-[11px] font-medium text-ink-400">g</span>
              </p>
              <p className="mt-0.5 text-[10px] text-ink-400">Goal {goals.protein} g / day</p>
            </Card>
          </div>

          <Card className="p-5">
            <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Calories this week</h3>
            <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
              Bars above the line are over your daily target — one day is just data.
            </p>
            <div className="mt-3">
              <CalorieChart data={chartData} height={230} />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-ink-100 px-5 py-4 dark:border-white/[0.06]">
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Daily breakdown</h3>
              <p className="text-[12px] text-ink-500 dark:text-ink-300">
                Tap a day to see its meals.
              </p>
            </div>
            {weekEntries.length === 0 ? (
              <EmptyState
                icon={<UtensilsCrossed className="h-5 w-5" />}
                title="No food logged this week"
                description="Your weekly history will appear here once you start logging meals."
                action={
                  <Button size="sm" onClick={() => openAdd("breakfast")}>
                    <Plus className="h-4 w-4" /> Add food
                  </Button>
                }
                className="m-5"
              />
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-white/[0.05]">
                {[...weekDays].reverse().map((day) => {
                  const over = day.calories > goals.calories;
                  const isOpen = expanded === day.date;
                  return (
                    <li key={day.date}>
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : day.date)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-ink-50/50 dark:hover:bg-white/[0.02] sm:px-5"
                      >
                        <div className="w-14 shrink-0">
                          <p className="text-[11px] font-semibold text-ink-900 dark:text-white">
                            {day.date === today ? "Today" : fmtDate(day.date, "EEE")}
                          </p>
                          <p className="text-[10px] text-ink-400">{fmtDate(day.date, "d MMM")}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-ink-600 dark:text-ink-200">
                              {Math.round(day.calories)} kcal
                            </span>
                            <span className={over ? "text-amber-600 dark:text-amber-400" : "text-ink-400"}>
                              {day.entries.length === 0
                                ? "No entries"
                                : over
                                  ? `${Math.round(day.calories - goals.calories)} over`
                                  : `${Math.round(goals.calories - day.calories)} left`}
                            </span>
                          </div>
                          <ProgressBar
                            value={day.calories}
                            max={goals.calories}
                            color={over ? "#f59e0b" : "#2c9b6c"}
                            height={5}
                            className="mt-1.5"
                          />
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-ink-400 transition",
                            isOpen && "rotate-180"
                          )}
                        />
                      </button>

                      {isOpen ? (
                        <div className="bg-ink-50/50 px-4 pb-4 pt-1 dark:bg-white/[0.02] sm:px-5">
                          {day.entries.length === 0 ? (
                            <p className="py-2 text-[12px] text-ink-400">Nothing logged on this day.</p>
                          ) : (
                            groupByMeal(day.entries).map(({ meal, items }) =>
                              items.length > 0 ? (
                                <div key={meal} className="mt-2">
                                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                                    {MEAL_LABELS[meal]} · {Math.round(items.reduce((s, i) => s + i.calories, 0))} kcal
                                  </p>
                                  <ul className="mt-1 space-y-1">
                                    {items.map((entry) => (
                                      <li
                                        key={entry.id}
                                        className="flex items-center justify-between gap-3 text-[12px]"
                                      >
                                        <span className="min-w-0 truncate text-ink-600 dark:text-ink-300">
                                          {entry.name}{" "}
                                          <span className="text-ink-400">× {entry.quantity}</span>
                                        </span>
                                        <span className="shrink-0 font-medium text-ink-800 dark:text-white">
                                          {Math.round(entry.calories)} kcal
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : null
                            )
                          )}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={closeAdd}
        title="Add food"
        description="Search the food library or enter your own nutrition details."
        size="lg"
      >
        <div className="mb-4 flex rounded-xl border border-ink-100 bg-ink-50/60 p-1 dark:border-white/[0.07] dark:bg-white/[0.03]">
          {(
            [
              { id: "search", label: "Search foods" },
              { id: "custom", label: "Custom entry" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAddTab(item.id);
                setFormError(null);
                setFieldErrors({});
              }}
              className={cn(
                "flex-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition",
                addTab === item.id
                  ? "bg-white text-ink-900 shadow-sm dark:bg-white/10 dark:text-white"
                  : "text-ink-500 dark:text-ink-300"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form id="add-food-form" onSubmit={submitAdd} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="meal">Meal</Label>
              <Select
                id="meal"
                value={mealType}
                onChange={(event) => setMealType(event.target.value as MealType)}
              >
                {MEAL_ORDER.map((meal) => (
                  <option key={meal} value={meal}>
                    {MEAL_LABELS[meal]}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="entry-date">Date</Label>
              <Input
                id="entry-date"
                type="date"
                max={today}
                value={entryDate}
                onChange={(event) => setEntryDate(event.target.value)}
              />
              <FieldError>{fieldErrors.date}</FieldError>
            </div>
          </div>

          {addTab === "search" ? (
            <div>
              <Label htmlFor="food-search">Find a food</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <Input
                  id="food-search"
                  placeholder="Try daal, chicken, roti, yogurt…"
                  className="pl-10"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  autoComplete="off"
                />
              </div>
              <FieldError>{fieldErrors.food}</FieldError>

              {selected ? (
                <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3 dark:border-brand-500/25 dark:bg-brand-500/[0.08]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold text-ink-950 dark:text-white">
                        {selected.name}
                      </p>
                      <p className="text-[11px] text-ink-500 dark:text-ink-300">
                        {selected.calories} kcal · P {selected.protein}g · C {selected.carbs}g · F{" "}
                        {selected.fat}g per {selected.serving}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="text-[10px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-ink-100 dark:border-white/[0.07]">
                  {searching ? (
                    <div className="space-y-2 p-3">
                      {[0, 1, 2].map((index) => (
                        <div
                          key={index}
                          className="h-10 animate-pulse rounded-lg bg-ink-100 dark:bg-white/[0.05]"
                        />
                      ))}
                    </div>
                  ) : results.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-[12px] text-ink-500 dark:text-ink-300">
                        No foods found{query ? ` for “${query}”` : ""}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAddTab("custom");
                          setCustom((value) => ({ ...value, name: query }));
                        }}
                        className="mt-1 text-[12px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
                      >
                        Add it as a custom entry
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-ink-100 dark:divide-white/[0.05]">
                      {results.map((food) => (
                        <li key={food.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(food);
                              setQuantity("1");
                              setFieldErrors({});
                            }}
                            className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition hover:bg-ink-50 dark:hover:bg-white/[0.04]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-medium text-ink-900 dark:text-white">
                                {food.name}
                              </p>
                              <p className="text-[10px] text-ink-400">{food.serving}</p>
                            </div>
                            <span className="shrink-0 text-[11px] font-semibold text-ink-600 dark:text-ink-200">
                              {Math.round(food.calories)} kcal
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <Label htmlFor="custom-name">Food name</Label>
                <Input
                  id="custom-name"
                  placeholder="e.g. Homemade chicken salan"
                  value={custom.name}
                  onChange={(event) => setCustom({ ...custom, name: event.target.value })}
                />
                <FieldError>{fieldErrors.name}</FieldError>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="custom-serving">Serving description</Label>
                  <Input
                    id="custom-serving"
                    placeholder="1 bowl / 1 piece / 100 g"
                    value={custom.serving}
                    onChange={(event) => setCustom({ ...custom, serving: event.target.value })}
                  />
                  <FieldError>{fieldErrors.serving}</FieldError>
                </div>
                <div>
                  <Label htmlFor="custom-quantity">Quantity</Label>
                  <Input
                    id="custom-quantity"
                    type="number"
                    min={0.25}
                    step={0.25}
                    value={custom.quantity}
                    onChange={(event) => {
                      setCustom({ ...custom, quantity: event.target.value });
                      setQuantity(event.target.value);
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { key: "calories", label: "Calories" },
                    { key: "protein", label: "Protein (g)" },
                    { key: "carbs", label: "Carbs (g)" },
                    { key: "fat", label: "Fat (g)" },
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <Label htmlFor={`custom-${field.key}`}>{field.label}</Label>
                    <Input
                      id={`custom-${field.key}`}
                      type="number"
                      min={0}
                      step={0.1}
                      value={custom[field.key]}
                      onChange={(event) =>
                        setCustom({ ...custom, [field.key]: event.target.value })
                      }
                    />
                    <FieldError>{fieldErrors[field.key]}</FieldError>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-ink-400">
                Enter values per serving. We&apos;ll multiply by quantity.
              </p>
            </div>
          )}

          <div className="rounded-xl bg-ink-50/70 p-3 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label htmlFor="quantity" className="mb-1">
                  Quantity
                </Label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity(String(Math.max(0.25, round(currentQuantity - 0.25, 2))))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-ink-200"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <Input
                    id="quantity"
                    type="number"
                    min={0.25}
                    step={0.25}
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    className="h-9 w-20 text-center"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(String(round(currentQuantity + 0.25, 2)))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-ink-200"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <FieldError>{fieldErrors.quantity}</FieldError>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium text-ink-400">Total</p>
                <p className="font-display text-xl font-bold text-ink-950 dark:text-white">
                  {Math.round(preview.calories)}
                  <span className="ml-0.5 text-[10px] font-medium text-ink-400">kcal</span>
                </p>
                <p className="text-[10px] text-ink-400">
                  P {Math.round(preview.protein)} · C {Math.round(preview.carbs)} · F{" "}
                  {Math.round(preview.fat)}
                </p>
              </div>
            </div>
          </div>

          {formError ? (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
            </div>
          ) : null}
        </form>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={closeAdd} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="add-food-form" loading={saving}>
            <Check className="h-4 w-4" /> Add to {MEAL_LABELS[mealType].toLowerCase()}
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit food entry"
        description={editing ? editing.name : undefined}
      >
        {editing ? (
          <form onSubmit={submitEdit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="edit-meal">Meal</Label>
                <Select
                  id="edit-meal"
                  value={editMeal}
                  onChange={(event) => setEditMeal(event.target.value as MealType)}
                >
                  {MEAL_ORDER.map((meal) => (
                    <option key={meal} value={meal}>
                      {MEAL_LABELS[meal]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-quantity">Quantity</Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  min={0.25}
                  step={0.25}
                  value={editQuantity}
                  onChange={(event) => setEditQuantity(event.target.value)}
                />
                <FieldError>{fieldErrors.quantity}</FieldError>
              </div>
            </div>

            {editing.food_id === null ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { key: "calories", label: "Calories" },
                    { key: "protein", label: "Protein" },
                    { key: "carbs", label: "Carbs" },
                    { key: "fat", label: "Fat" },
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <Label htmlFor={`edit-${field.key}`}>{field.label} (per serving)</Label>
                    <Input
                      id={`edit-${field.key}`}
                      type="number"
                      min={0}
                      step={0.1}
                      value={editCustom[field.key]}
                      onChange={(event) =>
                        setEditCustom({ ...editCustom, [field.key]: event.target.value })
                      }
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-ink-50/70 px-3 py-2.5 text-[11px] text-ink-500 dark:bg-white/[0.03] dark:text-ink-300">
                Nutrition for library foods is fixed per serving. Adjust the quantity to change
                the total.
              </p>
            )}

            {formError ? (
              <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                {formError}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" type="button" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={editSaving}>
                Save changes
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete this food entry?"
        description={
          deleting
            ? `“${deleting.name}” (${Math.round(deleting.calories)} kcal) will be removed from your log. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete entry"
      />
    </div>
  );
}

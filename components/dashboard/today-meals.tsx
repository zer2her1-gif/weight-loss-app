import Link from "next/link";
import { Coffee, Cookie, Moon, Plus, Sun, UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MEAL_LABELS } from "@/lib/utils";
import type { FoodEntry } from "@/lib/types";

const MEAL_ICONS = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
};

const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"] as const;

export function TodayMeals({ entries }: { entries: FoodEntry[] }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Today&apos;s meals</h3>
          <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
            {entries.length === 0
              ? "Log your first meal to see it here."
              : `${entries.length} item${entries.length === 1 ? "" : "s"} logged today`}
          </p>
        </div>
        <Link
          href="/food"
          className="text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          View all
        </Link>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {MEAL_ORDER.map((meal) => {
          const items = entries.filter((entry) => entry.meal_type === meal);
          const calories = items.reduce((sum, item) => sum + item.calories, 0);
          const Icon = MEAL_ICONS[meal];
          return (
            <div
              key={meal}
              className="flex items-center gap-3 rounded-xl border border-ink-100 p-2.5 dark:border-white/[0.06]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500 dark:bg-white/[0.04] dark:text-ink-300">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[12px] font-semibold text-ink-900 dark:text-white">
                    {MEAL_LABELS[meal]}
                  </p>
                  {calories > 0 ? (
                    <span className="text-[10px] font-medium text-ink-400">
                      {Math.round(calories)} kcal
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-[11px] text-ink-400">
                  {items.length > 0
                    ? items
                        .slice(0, 2)
                        .map((item) => item.name)
                        .join(" · ") + (items.length > 2 ? ` +${items.length - 2}` : "")
                    : "Nothing logged yet"}
                </p>
              </div>
              <Link
                href={`/food?add=1&meal=${meal}`}
                aria-label={`Add ${MEAL_LABELS[meal]}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50/60 p-3 dark:bg-brand-500/[0.07]">
        <UtensilsCrossed className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-300" />
        <p className="text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
          Logging consistently is more useful than being perfect.{" "}
          <Link href="/meals" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">
            Need an idea?
          </Link>
        </p>
      </div>
    </Card>
  );
}

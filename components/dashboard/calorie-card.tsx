import Link from "next/link";
import { ArrowRight, Flame, UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressRing, ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { fmtNumber } from "@/lib/utils";

export function CalorieCard({
  consumed,
  goal,
  protein,
  carbs,
  fat,
  proteinGoal,
  carbsGoal,
  fatGoal,
  entriesCount,
}: {
  consumed: number;
  goal: number;
  protein: number;
  carbs: number;
  fat: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  entriesCount: number;
}) {
  const remaining = Math.round(goal - consumed);
  const over = remaining < 0;

  return (
    <Card className="relative overflow-hidden p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-100/60 blur-3xl dark:bg-brand-500/10"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-300">
            Daily calories
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-ink-950 dark:text-white">
            {entriesCount === 0 ? "Ready when you are" : over ? "A little over today" : "You're on track"}
          </h2>
        </div>
        <Badge tone={over ? "amber" : "brand"}>
          <Flame className="h-3 w-3" />
          {over ? `${Math.abs(remaining)} over` : `${remaining} left`}
        </Badge>
      </div>

      <div className="relative mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <ProgressRing
          value={consumed}
          max={goal}
          size={158}
          stroke={13}
          color={over ? "#f59e0b" : "#2c9b6c"}
          label={`${Math.round(consumed)} of ${goal} calories`}
        >
          <p className="text-[10px] font-medium uppercase tracking-wide text-ink-400">
            {over ? "Over by" : "Remaining"}
          </p>
          <p className="font-display text-[30px] font-extrabold leading-none tracking-tight text-ink-950 dark:text-white">
            {Math.abs(remaining)}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-ink-400">kcal</p>
        </ProgressRing>

        <div className="w-full flex-1">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] text-ink-400">Eaten</p>
              <p className="font-display text-xl font-bold text-ink-950 dark:text-white">
                {fmtNumber(consumed)}
                <span className="ml-1 text-[11px] font-medium text-ink-400">kcal</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-ink-400">Goal</p>
              <p className="text-[13px] font-semibold text-ink-700 dark:text-ink-200">
                {fmtNumber(goal)} kcal
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {[
              { label: "Protein", value: protein, goal: proteinGoal, color: "#e11d48" },
              { label: "Carbs", value: carbs, goal: carbsGoal, color: "#0284c7" },
              { label: "Fat", value: fat, goal: fatGoal, color: "#7c3aed" },
            ].map((macro) => (
              <div key={macro.label}>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-ink-500 dark:text-ink-300">{macro.label}</span>
                  <span className="font-semibold text-ink-700 dark:text-ink-200">
                    {Math.round(macro.value)} / {macro.goal} g
                  </span>
                </div>
                <ProgressBar value={macro.value} max={macro.goal} color={macro.color} height={6} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-ink-100 pt-4 dark:border-white/[0.06]">
        <Link
          href="/food"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          <UtensilsCrossed className="h-3.5 w-3.5" /> Open food log
        </Link>
        <Link
          href="/food?add=1"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-600 transition hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
        >
          Add food <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}

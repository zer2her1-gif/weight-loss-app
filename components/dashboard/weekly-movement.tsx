import Link from "next/link";
import { ArrowRight, Check, Dumbbell } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { fmtDate } from "@/lib/utils";
import type { WorkoutLog } from "@/lib/types";

export function WeeklyMovement({
  days,
  weeklyCount,
  goal,
  minutes,
  burned,
  todayLogs,
}: {
  days: { date: string; burned: number }[];
  weeklyCount: number;
  goal: number;
  minutes: number;
  burned: number;
  todayLogs: WorkoutLog[];
}) {
  const max = Math.max(...days.map((day) => day.burned), 100);

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
            Movement
          </p>
          <p className="mt-2 text-[15px] font-bold text-ink-950 dark:text-white">
            {weeklyCount} of {goal} workouts
          </p>
          <p className="text-[11px] text-ink-400">this week</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
          <Dumbbell className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar value={weeklyCount} max={goal} color="#7c3aed" height={7} />
      </div>

      <div className="mt-4 flex items-end justify-between gap-1.5">
        {days.map((day) => (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-14 w-full items-end justify-center">
              <div
                className="w-full max-w-[18px] rounded-md bg-violet-200 dark:bg-violet-500/25"
                style={{ height: `${Math.max(4, (day.burned / max) * 56)}px` }}
                title={`${day.burned} kcal burned`}
              />
            </div>
            <span className="text-[9px] font-medium text-ink-400">
              {fmtDate(day.date, "EEEEE")}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex-1 space-y-1.5">
        {todayLogs.length > 0 ? (
          todayLogs.slice(0, 2).map((log) => (
            <div
              key={log.id}
              className="flex items-center gap-2 rounded-lg bg-brand-50/60 px-2.5 py-2 dark:bg-brand-500/[0.08]"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />
              <p className="truncate text-[11px] font-medium text-ink-700 dark:text-ink-200">
                {log.plan_title}
              </p>
              <span className="ml-auto shrink-0 text-[10px] text-ink-400">
                {log.calories_burned} kcal
              </span>
            </div>
          ))
        ) : (
          <p className="rounded-lg bg-ink-50/70 px-2.5 py-2 text-[11px] text-ink-400 dark:bg-white/[0.03]">
            No workout logged today. A short walk counts.
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-3 text-[11px] dark:border-white/[0.06]">
        <span className="text-ink-400">
          {minutes} min · {burned} kcal this week
        </span>
        <Link
          href="/workouts"
          className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline dark:text-violet-300"
        >
          Workouts <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}

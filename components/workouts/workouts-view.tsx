"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Check,
  ChevronDown,
  Clock,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Info,
  Plus,
  RotateCcw,
  Trophy,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressRing, ProgressBar } from "@/components/ui/progress";
import { Input } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { cn, fmtDate, fmtNumber, isoDaysAgo, todayISO } from "@/lib/utils";
import type { WorkoutLevel, WorkoutLog, WorkoutPlan } from "@/lib/types";

const CATEGORY_ICONS = {
  Cardio: Footprints,
  Strength: Dumbbell,
  Core: HeartPulse,
  Mobility: Activity,
  Recovery: RotateCcw,
};

const STEP_GOAL = 7000;

export function WorkoutsView({
  plans,
  weekLogs,
  historyLogs,
  weeklyGoal,
  stepLogs,
  todaySteps,
}: {
  plans: WorkoutPlan[];
  weekLogs: WorkoutLog[];
  historyLogs: WorkoutLog[];
  weeklyGoal: number;
  stepLogs: { date: string; steps: number }[];
  todaySteps: number;
}) {
  const router = useRouter();
  const today = todayISO();
  const [level, setLevel] = useState<"all" | WorkoutLevel>("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [busyPlan, setBusyPlan] = useState<number | null>(null);
  const [completed, setCompleted] = useState<Set<number>>(
    () => new Set(weekLogs.filter((log) => log.date === today).map((log) => log.plan_id))
  );
  const [confirmUndo, setConfirmUndo] = useState<{ planId: number; title: string } | null>(null);
  const [undoBusy, setUndoBusy] = useState(false);
  const [stepsValue, setStepsValue] = useState(String(todaySteps));
  const [stepsBusy, setStepsBusy] = useState(false);

  useEffect(() => {
    setCompleted(new Set(weekLogs.filter((log) => log.date === today).map((log) => log.plan_id)));
  }, [weekLogs, today]);

  useEffect(() => {
    setStepsValue(String(todaySteps));
  }, [todaySteps]);

  const filteredPlans = useMemo(
    () => plans.filter((plan) => level === "all" || plan.level === level),
    [plans, level]
  );

  const weekMinutes = weekLogs.reduce((sum, log) => sum + log.duration_min, 0);
  const weekBurned = weekLogs.reduce((sum, log) => sum + log.calories_burned, 0);
  const weeklyCount = weekLogs.length;

  const lastDone = useMemo(() => {
    const map = new Map<number, string>();
    for (const log of historyLogs) {
      if (!map.has(log.plan_id)) map.set(log.plan_id, log.date);
    }
    return map;
  }, [historyLogs]);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = isoDaysAgo(6 - index);
    const dayLogs = weekLogs.filter((log) => log.date === date);
    return {
      date,
      count: dayLogs.length,
      burned: dayLogs.reduce((sum, log) => sum + log.calories_burned, 0),
    };
  });

  const stepsMap = new Map(stepLogs.map((log) => [log.date, log.steps]));
  const stepDays = Array.from({ length: 7 }, (_, index) => {
    const date = isoDaysAgo(6 - index);
    return { date, steps: stepsMap.get(date) ?? 0 };
  });
  const maxSteps = Math.max(...stepDays.map((day) => day.steps), STEP_GOAL);

  async function completeWorkout(plan: WorkoutPlan) {
    setBusyPlan(plan.id);
    try {
      const response = await fetch("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id, date: today }),
      });
      if (!response.ok) {
        const payload = await response.json();
        toast.error(payload.error ?? "Could not save this workout.");
        return;
      }
      setCompleted((current) => new Set(current).add(plan.id));
      toast.success(`${plan.title} marked complete`);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setBusyPlan(null);
    }
  }

  async function undoWorkout() {
    if (!confirmUndo) return;
    setUndoBusy(true);
    try {
      const response = await fetch(
        `/api/workouts?planId=${confirmUndo.planId}&date=${today}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        toast.error("Could not undo this workout.");
        return;
      }
      setCompleted((current) => {
        const next = new Set(current);
        next.delete(confirmUndo.planId);
        return next;
      });
      toast.success("Workout completion removed");
      setConfirmUndo(null);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setUndoBusy(false);
    }
  }

  async function saveSteps(next: number) {
    if (!Number.isFinite(next) || next < 0 || next > 150000) {
      toast.error("Enter a step count between 0 and 150,000.");
      return;
    }
    setStepsBusy(true);
    try {
      const response = await fetch("/api/steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today, steps: Math.round(next) }),
      });
      if (!response.ok) {
        toast.error("Could not save your steps.");
        return;
      }
      setStepsValue(String(Math.round(next)));
      toast.success("Steps saved");
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setStepsBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Activity"
        title="Move in a way you enjoy"
        description="No-equipment workouts you can do at home. Start where you are — a 15-minute walk counts."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProgressRing
              value={weeklyCount}
              max={weeklyGoal}
              size={140}
              stroke={12}
              color="#7c3aed"
              label={`${weeklyCount} of ${weeklyGoal} workouts this week`}
            >
              <p className="font-display text-[26px] font-extrabold leading-none text-ink-950 dark:text-white">
                {weeklyCount}
                <span className="text-[12px] font-medium text-ink-400">/{weeklyGoal}</span>
              </p>
              <p className="text-[9px] font-medium uppercase tracking-wide text-ink-400">workouts</p>
            </ProgressRing>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">
                  This week&apos;s activity
                </h2>
              </div>
              <p className="mt-1 text-[12px] text-ink-500 dark:text-ink-300">
                {weeklyCount >= weeklyGoal
                  ? "Weekly goal reached. Prioritise recovery and consistency."
                  : `${weeklyGoal - weeklyCount} more session${weeklyGoal - weeklyCount === 1 ? "" : "s"} to reach your weekly goal.`}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: "Workouts", value: String(weeklyCount) },
                  { label: "Minutes", value: String(weekMinutes) },
                  { label: "Burned", value: `${weekBurned}` },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-ink-50/70 p-2.5 text-center dark:bg-white/[0.03]">
                    <p className="font-display text-lg font-bold text-ink-950 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-[9px] font-medium uppercase tracking-wide text-ink-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-end justify-between gap-1.5">
                {weekDays.map((day) => (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold",
                        day.count > 0
                          ? "border-violet-500 bg-violet-500 text-white"
                          : "border-ink-200 text-ink-300 dark:border-white/10 dark:text-ink-500"
                      )}
                    >
                      {day.count > 0 ? <Check className="h-3 w-3" /> : fmtDate(day.date, "EEEEE")}
                    </div>
                    <span className="text-[9px] text-ink-400">{fmtDate(day.date, "d")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
                Daily steps
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-ink-950 dark:text-white">
                {fmtNumber(Number(stepsValue) || 0)}
                <span className="ml-1 text-[11px] font-medium text-ink-400">
                  / {fmtNumber(STEP_GOAL)}
                </span>
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
              <Footprints className="h-5 w-5" />
            </div>
          </div>

          <ProgressBar
            value={Number(stepsValue) || 0}
            max={STEP_GOAL}
            color="#0ea5e9"
            height={7}
            className="mt-3"
          />

          <div className="mt-3 flex items-center gap-2">
            <Input
              type="number"
              min={0}
              max={150000}
              step={100}
              value={stepsValue}
              onChange={(event) => setStepsValue(event.target.value)}
              aria-label="Steps today"
              className="h-9"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => saveSteps(Number(stepsValue) || 0)}
              loading={stepsBusy}
            >
              Save
            </Button>
          </div>

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => saveSteps((Number(stepsValue) || 0) + 1000)}
              disabled={stepsBusy}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-sky-50 py-1.5 text-[10px] font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-60 dark:bg-sky-500/10 dark:text-sky-300"
            >
              <Plus className="h-3 w-3" /> 1,000
            </button>
            <button
              type="button"
              onClick={() => saveSteps((Number(stepsValue) || 0) + 2500)}
              disabled={stepsBusy}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-sky-50 py-1.5 text-[10px] font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-60 dark:bg-sky-500/10 dark:text-sky-300"
            >
              <Plus className="h-3 w-3" /> 2,500
            </button>
          </div>

          <div className="mt-4 flex h-12 items-end gap-1.5">
            {stepDays.map((day) => (
              <div
                key={day.date}
                className="flex-1 rounded-t-md bg-sky-200 dark:bg-sky-500/25"
                style={{ height: `${Math.max(3, (day.steps / maxSteps) * 48)}px` }}
                title={`${fmtDate(day.date, "EEE")}: ${fmtNumber(day.steps)} steps`}
              />
            ))}
          </div>
          <p className="mt-2 text-[10px] text-ink-400">
            7,000 steps is a general daily target. Any movement above your usual is progress.
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">
            Workout library
          </h2>
          <p className="text-[12px] text-ink-500 dark:text-ink-300">
            {filteredPlans.length} session{filteredPlans.length === 1 ? "" : "s"} · no equipment needed
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-ink-100 bg-white p-1 dark:border-white/[0.07] dark:bg-white/[0.03]">
          {(
            [
              { value: "all" as const, label: "All" },
              { value: "beginner" as const, label: "Beginner" },
              { value: "intermediate" as const, label: "Intermediate" },
            ]
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setLevel(option.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[11px] font-semibold transition",
                level === option.value
                  ? "bg-brand-600 text-white"
                  : "text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {filteredPlans.length === 0 ? (
        <Card className="p-5">
          <EmptyState
            icon={<Dumbbell className="h-5 w-5" />}
            title="No workouts in this filter"
            description="Try another level to see available sessions."
            action={
              <Button size="sm" variant="soft" onClick={() => setLevel("all")}>
                Show all
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan) => {
            const Icon = CATEGORY_ICONS[plan.category as keyof typeof CATEGORY_ICONS] ?? Dumbbell;
            const isCompleted = completed.has(plan.id);
            const isOpen = expanded === plan.id;
            return (
              <Card key={plan.id} className="flex flex-col overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Badge tone={plan.level === "beginner" ? "brand" : "violet"}>
                        {plan.level === "beginner" ? "Beginner" : "Intermediate"}
                      </Badge>
                      {isCompleted ? (
                        <Badge tone="sky">
                          <Check className="h-3 w-3" /> Done today
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-[15px] font-bold text-ink-950 dark:text-white">
                    {plan.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-500 dark:text-ink-300">
                    {plan.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-ink-500 dark:text-ink-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-ink-400" /> {plan.duration_min} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-ink-400" /> ~{plan.calories} kcal
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5 text-ink-400" /> {plan.focus}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : plan.id)}
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
                    aria-expanded={isOpen}
                  >
                    {isOpen ? "Hide exercises" : "View exercises"}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition", isOpen && "rotate-180")} />
                  </button>

                  {isOpen ? (
                    <ul className="mt-3 space-y-1.5 rounded-xl bg-ink-50/70 p-3 dark:bg-white/[0.03]">
                      {plan.exercises.map((exercise) => (
                        <li key={exercise.name} className="flex items-start gap-2 text-[11px]">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                          <span>
                            <span className="font-medium text-ink-700 dark:text-ink-200">
                              {exercise.name}
                            </span>{" "}
                            <span className="text-ink-400">{exercise.detail}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink-100 p-4 dark:border-white/[0.06]">
                  <span className="text-[10px] text-ink-400">
                    {lastDone.has(plan.id)
                      ? `Last done ${fmtDate(lastDone.get(plan.id)!, "d MMM")}`
                      : "Not done yet"}
                  </span>
                  {isCompleted ? (
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => setConfirmUndo({ planId: plan.id, title: plan.title })}
                    >
                      <Check className="h-3.5 w-3.5" /> Completed
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => completeWorkout(plan)}
                      loading={busyPlan === plan.id}
                    >
                      <Check className="h-3.5 w-3.5" /> Mark complete
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-ink-100 px-5 py-4 dark:border-white/[0.06]">
          <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Activity history</h3>
          <p className="text-[12px] text-ink-500 dark:text-ink-300">Completed sessions from the last 60 days.</p>
        </div>
        {historyLogs.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-5 w-5" />}
            title="No activity logged yet"
            description="Mark a workout complete and it will appear here. A walk around the block is a good start."
            className="m-5"
          />
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-white/[0.05]">
            {historyLogs.slice(0, 30).map((log) => (
              <li key={log.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                  <Dumbbell className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink-900 dark:text-white">
                    {log.plan_title}
                  </p>
                  <p className="text-[11px] text-ink-400">
                    {log.date === today ? "Today" : fmtDate(log.date, "d MMM yyyy")} ·{" "}
                    {log.duration_min} min · {log.calories_burned} kcal
                  </p>
                </div>
                <Badge tone="brand">Done</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <HealthDisclaimer />

      <ConfirmDialog
        open={Boolean(confirmUndo)}
        onClose={() => setConfirmUndo(null)}
        onConfirm={undoWorkout}
        loading={undoBusy}
        title="Undo this workout?"
        description={
          confirmUndo
            ? `“${confirmUndo.title}” will be marked as not completed for today. You can complete it again at any time.`
            : ""
        }
        confirmLabel="Undo completion"
      />

      <p className="flex items-start gap-2 text-[10px] leading-relaxed text-ink-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Start slowly and stop if you feel pain, dizziness or unusual shortness of breath. Calorie
        burn figures are estimates. If you have a health condition or have not exercised in a while,
        speak with a healthcare professional first.
      </p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Info,
  Plus,
  Scale,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, FieldError } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ProgressBar } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { WeightChart } from "@/components/charts/weight-chart";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { calculateBMI, bmiCategory, projectGoal, weeklyTrend } from "@/lib/nutrition";
import { clamp, cn, fmtDate, isoDaysAgo, round, todayISO } from "@/lib/utils";
import type { WeightLog } from "@/lib/types";

export function WeightTracker({
  logs,
  heightCm,
  targetWeight,
  profileWeight,
}: {
  logs: WeightLog[];
  heightCm: number | null;
  targetWeight: number | null;
  profileWeight: number | null;
}) {
  const router = useRouter();
  const today = todayISO();
  const logsAsc = useMemo(() => [...logs].reverse(), [logs]);
  const latest = logs[0];
  const current = latest?.weight_kg ?? profileWeight ?? 0;
  const target = targetWeight ?? current;
  const start = logsAsc[0]?.weight_kg ?? current;
  const lost = Math.max(0, start - current);
  const remaining = Math.max(0, current - target);
  const totalToLose = start - target;
  const progress = totalToLose > 0 ? clamp((lost / totalToLose) * 100, 0, 100) : current <= target ? 100 : 0;

  const trend = weeklyTrend(logsAsc);
  const projection = projectGoal(current, target, trend);
  const bmi = heightCm ? calculateBMI(current, heightCm) : 0;
  const bmiCat = bmiCategory(bmi);
  const targetBmi = heightCm ? calculateBMI(target, heightCm) : 0;

  const change7 = useMemo(() => {
    const recent = logsAsc.filter((log) => log.date >= isoDaysAgo(7));
    if (recent.length < 2) return null;
    return round(recent[recent.length - 1].weight_kg - recent[0].weight_kg, 1);
  }, [logsAsc]);

  const change30 = useMemo(() => {
    const recent = logsAsc.filter((log) => log.date >= isoDaysAgo(30));
    if (recent.length < 2) return null;
    return round(recent[recent.length - 1].weight_kg - recent[0].weight_kg, 1);
  }, [logsAsc]);

  const [range, setRange] = useState<30 | 90 | 0>(30);
  const chartData = useMemo(() => {
    const cutoff = range === 0 ? "" : isoDaysAgo(range - 1);
    return logsAsc
      .filter((log) => !cutoff || log.date >= cutoff)
      .map((log) => ({ date: log.date, weight: log.weight_kg }));
  }, [logsAsc, range]);

  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState(latest ? String(latest.weight_kg) : "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<WeightLog | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  function openModal() {
    setDate(today);
    setWeight(latest ? String(latest.weight_kg) : "");
    setNote("");
    setErrors({});
    setServerError(null);
    setOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    const weightNum = Number(weight);
    if (!weight) next.weight = "Enter your weight";
    else if (!Number.isFinite(weightNum) || weightNum < 25 || weightNum > 400)
      next.weight = "Enter a weight between 25 and 400 kg";
    if (!date) next.date = "Choose a date";
    else if (date > today) next.date = "You cannot log a future date";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    setServerError(null);
    try {
      const response = await fetch("/api/weight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, weightKg: weightNum, note: note.trim() || null }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setServerError(payload.error ?? "Could not save your weigh-in.");
        return;
      }
      toast.success("Weigh-in saved");
      setOpen(false);
      router.refresh();
    } catch {
      setServerError("Could not connect. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const response = await fetch(`/api/weight/${deleting.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not delete this weigh-in.");
        return;
      }
      toast.success("Weigh-in deleted");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const history = useMemo(() => {
    const ascending = logsAsc.map((log, index) => ({
      ...log,
      change: index > 0 ? round(log.weight_kg - logsAsc[index - 1].weight_kg, 1) : null,
    }));
    return [...ascending].reverse();
  }, [logsAsc]);

  const goalMessage = (() => {
    if (logs.length === 0) {
      return {
        title: "Log your first weigh-in",
        text: "Weigh yourself at a similar time of day — for example, in the morning before eating. One number is just a data point.",
        tone: "neutral" as const,
      };
    }
    if (current <= target) {
      return {
        title: "You've reached your target range",
        text: "Shift your focus to maintaining steady habits. Reaching a target is not the end of the journey — keeping it is the win.",
        tone: "good" as const,
      };
    }
    if (trend !== null && trend < -0.05) {
      return {
        title: `Trending about ${Math.abs(trend).toFixed(2)} kg per week`,
        text: projection
          ? `At this recent pace, you could reach your target in roughly ${projection.weeks} weeks (around ${fmtDate(projection.date.toISOString().slice(0, 10), "d MMM yyyy")}). This is an estimate, not a promise.`
          : "Keep logging regularly to see a clearer estimate. Weight loss naturally slows and fluctuates.",
        tone: "good" as const,
      };
    }
    if (trend !== null && trend > 0.05) {
      return {
        title: "Weight can fluctuate week to week",
        text: "Hydration, salt, sleep and hormones all affect the scale. Look at the 4-week trend, not a single weigh-in, before changing your plan.",
        tone: "warn" as const,
      };
    }
    return {
      title: "Your weight has been steady",
      text: "If weight loss is your goal, review your calorie target and activity level in your profile. Small, consistent adjustments work better than drastic changes.",
      tone: "neutral" as const,
    };
  })();

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Progress"
        title="Weight & measurements"
        description="Weigh in at your own pace. Trends matter far more than any single number on the scale."
        actions={
          <>
            <Link href="/profile#goal">
              <Button variant="secondary">
                <Target className="h-4 w-4" /> Edit goal
              </Button>
            </Link>
            <Button onClick={openModal}>
              <Plus className="h-4 w-4" /> Log weight
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Current weight"
          value={current ? current.toFixed(1) : "—"}
          unit="kg"
          sub={latest ? `Last logged ${fmtDate(latest.date, "d MMM")}` : "No weigh-ins yet"}
          icon={<Scale className="h-4 w-4" />}
          tone="brand"
        />
        <StatCard
          label="Total lost"
          value={lost.toFixed(1)}
          unit="kg"
          sub={`Started at ${start.toFixed(1)} kg`}
          icon={<TrendingDown className="h-4 w-4" />}
          tone="sky"
        />
        <StatCard
          label="To target"
          value={remaining.toFixed(1)}
          unit="kg"
          sub={`Target ${target.toFixed(1)} kg`}
          icon={<Target className="h-4 w-4" />}
          tone="violet"
        />
        <StatCard
          label="7-day change"
          value={change7 === null ? "—" : `${change7 > 0 ? "+" : ""}${change7}`}
          unit={change7 === null ? undefined : "kg"}
          sub={change7 === null ? "Need two weigh-ins" : "Short-term fluctuation"}
          icon={<CalendarDays className="h-4 w-4" />}
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Weight history</h3>
              <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
                {chartData.length} weigh-in{chartData.length === 1 ? "" : "s"} in this view
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-ink-100 bg-ink-50/60 p-0.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
              {(
                [
                  { value: 30 as const, label: "30d" },
                  { value: 90 as const, label: "90d" },
                  { value: 0 as const, label: "All" },
                ]
              ).map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => setRange(option.value)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                    range === option.value
                      ? "bg-white text-ink-900 shadow-sm dark:bg-white/10 dark:text-white"
                      : "text-ink-400 hover:text-ink-700 dark:hover:text-ink-200"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {chartData.length >= 2 ? (
            <div className="mt-3">
              <WeightChart data={chartData} target={target} height={270} />
            </div>
          ) : (
            <EmptyState
              icon={<TrendingUp className="h-5 w-5" />}
              title={chartData.length === 1 ? "One more weigh-in needed" : "No weigh-ins yet"}
              description="Log your weight on two different days and your trend chart will appear here."
              action={
                <Button size="sm" variant="soft" onClick={openModal}>
                  <Plus className="h-4 w-4" /> Log weight
                </Button>
              }
              className="mt-4"
            />
          )}

          <div className="mt-4 border-t border-ink-100 pt-4 dark:border-white/[0.06]">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-medium text-ink-500 dark:text-ink-300">Goal progress</span>
              <span className="font-semibold text-brand-700 dark:text-brand-300">
                {progress.toFixed(0)}%
              </span>
            </div>
            <ProgressBar value={progress} max={100} height={8} />
            <div className="mt-2 flex justify-between text-[10px] text-ink-400">
              <span>Start {start.toFixed(1)} kg</span>
              <span>Target {target.toFixed(1)} kg</span>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">BMI estimate</h3>
              <Info className="h-4 w-4 text-ink-400" />
            </div>
            <div className="mt-3 flex items-end justify-between">
              <p className="font-display text-4xl font-extrabold tracking-tight text-ink-950 dark:text-white">
                {bmi || "—"}
              </p>
              <Badge
                tone={
                  bmiCat === "Healthy range"
                    ? "brand"
                    : bmiCat === "Underweight" || bmiCat === "Obesity range"
                      ? "rose"
                      : "amber"
                }
              >
                {bmiCat}
              </Badge>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
              {heightCm
                ? `Based on ${current.toFixed(1)} kg and ${heightCm} cm. Target BMI ${targetBmi}.`
                : "Add your height in your profile to calculate BMI."}
            </p>
            <p className="mt-2 rounded-lg bg-ink-50/70 p-2.5 text-[10px] leading-relaxed text-ink-400 dark:bg-white/[0.03]">
              BMI is a screening tool, not a diagnosis. It can be misleading for athletes, during
              pregnancy, and across different ethnic groups. Discuss concerns with a professional.
            </p>
            {targetBmi > 0 && targetBmi < 18.5 ? (
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 p-2.5 text-[10px] leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                Your target BMI is below the healthy range. Consider a higher target.
              </p>
            ) : null}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              {goalMessage.tone === "good" ? (
                <TrendingDown className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              ) : goalMessage.tone === "warn" ? (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              ) : (
                <Info className="h-4 w-4 text-ink-400" />
              )}
              <h3 className="text-[13px] font-semibold text-ink-950 dark:text-white">
                {goalMessage.title}
              </h3>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
              {goalMessage.text}
            </p>
            {change30 !== null ? (
              <p className="mt-3 border-t border-ink-100 pt-3 text-[10px] text-ink-400 dark:border-white/[0.06]">
                30-day change:{" "}
                <span className="font-semibold text-ink-700 dark:text-ink-200">
                  {change30 > 0 ? "+" : ""}
                  {change30} kg
                </span>
              </p>
            ) : null}
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-white/[0.06]">
          <div>
            <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Weigh-in history</h3>
            <p className="text-[12px] text-ink-500 dark:text-ink-300">
              {logs.length} entr{logs.length === 1 ? "y" : "ies"} recorded
            </p>
          </div>
          <Button variant="soft" size="sm" onClick={openModal}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={<Scale className="h-5 w-5" />}
            title="No weigh-ins yet"
            description="Your entries will appear here. You can log daily, weekly — whatever feels manageable."
            action={
              <Button size="sm" onClick={openModal}>
                <Plus className="h-4 w-4" /> Log your weight
              </Button>
            }
            className="m-5"
          />
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-white/[0.05]">
            {history.map((log) => (
              <li key={log.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                  <Scale className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-ink-900 dark:text-white">
                    {log.date === today ? "Today" : fmtDate(log.date, "EEEE, d MMM yyyy")}
                  </p>
                  {log.note ? (
                    <p className="truncate text-[11px] text-ink-400">{log.note}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-bold text-ink-950 dark:text-white">
                    {log.weight_kg.toFixed(1)} kg
                  </p>
                  {log.change !== null && log.change !== 0 ? (
                    <p
                      className={cn(
                        "text-[10px] font-medium",
                        log.change < 0
                          ? "text-brand-600 dark:text-brand-400"
                          : "text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {log.change > 0 ? "+" : ""}
                      {log.change} kg
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleting(log)}
                  aria-label={`Delete weigh-in from ${fmtDate(log.date)}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <HealthDisclaimer />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Log a weigh-in"
        description="Use the same scale and a similar time of day for the most useful trend."
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="weight-date">Date</Label>
              <Input
                id="weight-date"
                type="date"
                max={today}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
              <FieldError>{errors.date}</FieldError>
            </div>
            <div>
              <Label htmlFor="weight-value">Weight (kg)</Label>
              <Input
                id="weight-value"
                type="number"
                inputMode="decimal"
                step={0.1}
                min={25}
                max={400}
                placeholder="e.g. 78.4"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
              <FieldError>{errors.weight}</FieldError>
            </div>
          </div>

          <div>
            <Label htmlFor="weight-note">Note (optional)</Label>
            <Textarea
              id="weight-note"
              placeholder="Morning weigh-in, after a rest day…"
              value={note}
              maxLength={200}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <p className="rounded-xl bg-ink-50/70 px-3 py-2.5 text-[11px] text-ink-400 dark:bg-white/[0.03]">
            If you already logged this date, saving will replace that entry. Weight naturally
            fluctuates by 1–2 kg day to day.
          </p>

          {serverError ? (
            <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {serverError}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              <Check className="h-4 w-4" /> Save weigh-in
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteBusy}
        title="Delete this weigh-in?"
        description={
          deleting
            ? `The entry for ${fmtDate(deleting.date, "d MMM yyyy")} (${deleting.weight_kg.toFixed(1)} kg) will be permanently removed.`
            : ""
        }
        confirmLabel="Delete entry"
      />
    </div>
  );
}

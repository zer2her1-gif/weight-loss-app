"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Droplets,
  Info,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  GlassWater,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { ProgressRing, ProgressBar } from "@/components/ui/progress";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { WaterChart } from "@/components/charts/water-chart";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { cn, fmtDate, isoDaysAgo, todayISO } from "@/lib/utils";
import type { WaterLog } from "@/lib/types";

export function WaterTracker({
  logs,
  weekDaily,
  goal,
}: {
  logs: WaterLog[];
  weekDaily: { date: string; amount_ml: number }[];
  goal: number;
}) {
  const router = useRouter();
  const today = todayISO();
  const [total, setTotal] = useState(logs.reduce((sum, log) => sum + log.amount_ml, 0));
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setTotal(logs.reduce((sum, log) => sum + log.amount_ml, 0));
  }, [logs]);

  const pct = goal > 0 ? Math.min((total / goal) * 100, 100) : 0;
  const remaining = Math.max(0, goal - total);

  const week = useMemo(() => {
    const map = new Map(weekDaily.map((entry) => [entry.date, entry.amount_ml]));
    return Array.from({ length: 7 }, (_, index) => {
      const date = isoDaysAgo(6 - index);
      return { date, ml: map.get(date) ?? 0, goal };
    });
  }, [weekDaily, goal]);

  const loggedDays = week.filter((day) => day.ml > 0).length;
  const average = loggedDays > 0 ? Math.round(week.reduce((sum, day) => sum + day.ml, 0) / loggedDays) : 0;

  async function add(amount: number) {
    if (amount < 50 || amount > 5000) {
      toast.error("Add between 50 ml and 5,000 ml at a time.");
      return;
    }
    setBusy(true);
    const previous = total;
    setTotal((value) => value + amount);
    try {
      const response = await fetch("/api/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today, amountMl: amount }),
      });
      if (!response.ok) throw new Error();
      const payload = await response.json();
      setTotal(payload.data.total);
      setCustom("");
      toast.success(`Added ${amount} ml`);
      router.refresh();
    } catch {
      setTotal(previous);
      toast.error("Could not add water. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function undo() {
    setBusy(true);
    try {
      const response = await fetch(`/api/water?date=${today}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Nothing to undo for today.");
        return;
      }
      const payload = await response.json();
      setTotal(payload.data.total);
      toast.success("Last water entry removed");
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeEntry(id: number) {
    setBusy(true);
    try {
      const response = await fetch(`/api/water?date=${today}&id=${id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not remove this entry.");
        return;
      }
      const payload = await response.json();
      setTotal(payload.data.total);
      toast.success("Water entry removed");
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setBusy(true);
    try {
      const response = await fetch(`/api/water?date=${today}&all=1`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not reset today's water.");
        return;
      }
      setTotal(0);
      setResetOpen(false);
      toast.success("Today's water log reset");
      router.refresh();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Hydration"
        title="Water tracker"
        description={`Your personalised goal is ${(goal / 1000).toFixed(1)} L, based on your body weight. Adjust it in your profile any time.`}
        actions={
          <Link href="/profile#goal">
            <Button variant="secondary">
              <Droplets className="h-4 w-4" /> Change goal
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="relative overflow-hidden p-5 lg:col-span-2 sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-sky-100/60 blur-3xl dark:bg-sky-500/10"
          />
          <div className="relative flex flex-col items-center gap-6 sm:flex-row">
            <ProgressRing
              value={total}
              max={goal}
              size={190}
              stroke={14}
              color="#0ea5e9"
              label={`${total} of ${goal} millilitres`}
            >
              <Droplets className="mb-1 h-4 w-4 text-sky-500" />
              <p className="font-display text-[30px] font-extrabold leading-none text-ink-950 dark:text-white">
                {(total / 1000).toFixed(2)}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-ink-400">of {(goal / 1000).toFixed(1)} L</p>
              <p className="mt-1 text-[9px] font-semibold text-sky-600 dark:text-sky-400">
                {Math.round(pct)}%
              </p>
            </ProgressRing>

            <div className="w-full flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-ink-950 dark:text-white">
                  {pct >= 100
                    ? "Hydration goal reached"
                    : remaining > 0
                      ? `${(remaining / 1000).toFixed(2)} L to go`
                      : "Let's get started"}
                </h2>
                {pct >= 100 ? <Badge tone="sky"><Check className="h-3 w-3" /> Complete</Badge> : null}
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-500 dark:text-ink-300">
                {pct >= 100
                  ? "Nicely done. Keep sipping through the rest of the day."
                  : "Sip steadily rather than all at once. Thirst, urine colour and how you feel are useful guides too."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[250, 500, 750, 1000].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    disabled={busy}
                    onClick={() => add(amount)}
                    className="flex h-12 flex-col items-center justify-center rounded-xl border border-sky-100 bg-sky-50/70 text-sky-700 transition hover:bg-sky-100 disabled:opacity-60 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20"
                  >
                    <span className="flex items-center gap-0.5 text-[12px] font-bold">
                      <Plus className="h-3 w-3" />
                      {amount}
                    </span>
                    <span className="text-[9px] font-medium opacity-70">ml</span>
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-end gap-2">
                <div className="flex-1">
                  <Label htmlFor="custom-water" className="mb-1">
                    Custom amount (ml)
                  </Label>
                  <Input
                    id="custom-water"
                    type="number"
                    min={50}
                    max={5000}
                    step={50}
                    placeholder="e.g. 300"
                    value={custom}
                    onChange={(event) => setCustom(event.target.value)}
                  />
                </div>
                <Button
                  onClick={() => add(Number(custom) || 0)}
                  loading={busy}
                  className="mb-[1px] bg-sky-600 hover:bg-sky-700"
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col p-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Today&apos;s log</h3>
              <p className="text-[11px] text-ink-400">
                {logs.length} entr{logs.length === 1 ? "y" : "ies"} · {(total / 1000).toFixed(2)} L
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
              <GlassWater className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-3 flex-1">
            {logs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-ink-200 px-4 py-8 text-center dark:border-white/10">
                <Droplets className="mx-auto h-6 w-6 text-ink-300" />
                <p className="mt-2 text-[12px] font-medium text-ink-600 dark:text-ink-300">
                  Nothing logged yet
                </p>
                <p className="mt-0.5 text-[11px] text-ink-400">Use a quick-add button to begin.</p>
              </div>
            ) : (
              <ul className="max-h-[190px] space-y-1.5 overflow-y-auto pr-1">
                {[...logs].reverse().map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center gap-2 rounded-lg bg-sky-50/60 px-2.5 py-2 dark:bg-sky-500/[0.07]"
                  >
                    <Droplets className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                    <span className="text-[12px] font-semibold text-ink-800 dark:text-white">
                      {log.amount_ml} ml
                    </span>
                    <span className="text-[10px] text-ink-400">
                      {new Date(log.created_at.replace(" ", "T") + "Z").toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEntry(log.id)}
                      disabled={busy}
                      aria-label={`Remove ${log.amount_ml} ml entry`}
                      className="ml-auto flex h-6 w-6 items-center justify-center rounded-md text-ink-300 transition hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex gap-2 border-t border-ink-100 pt-4 dark:border-white/[0.06]">
            <Button variant="secondary" size="sm" className="flex-1" onClick={undo} disabled={busy || logs.length === 0}>
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              onClick={() => setResetOpen(true)}
              disabled={busy || logs.length === 0}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">
                Last 7 days
              </h3>
              <p className="text-[12px] text-ink-500 dark:text-ink-300">
                Average {(average / 1000).toFixed(2)} L on {loggedDays} logged day{loggedDays === 1 ? "" : "s"}
              </p>
            </div>
            <Badge tone="sky">{Math.round((average / goal) * 100)}% avg</Badge>
          </div>
          <div className="mt-3">
            <WaterChart data={week} height={220} />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">Daily history</h3>
          <ul className="mt-3 space-y-2">
            {[...week].reverse().map((day) => {
              const dayPct = Math.min(100, Math.round((day.ml / goal) * 100));
              return (
                <li key={day.date}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-ink-600 dark:text-ink-300">
                      {day.date === today ? "Today" : fmtDate(day.date, "EEE, d MMM")}
                    </span>
                    <span
                      className={cn(
                        "font-semibold",
                        day.ml >= goal ? "text-sky-600 dark:text-sky-400" : "text-ink-500 dark:text-ink-300"
                      )}
                    >
                      {(day.ml / 1000).toFixed(2)} L
                    </span>
                  </div>
                  <ProgressBar
                    value={day.ml}
                    max={goal}
                    color={day.ml >= goal ? "#0284c7" : "#7dd3fc"}
                    height={5}
                    className="mt-1"
                  />
                  <p className="mt-0.5 text-[9px] text-ink-400">{dayPct}% of goal</p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card className="flex items-start gap-3 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
        <p className="text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
          Your goal is an estimate based on body weight. Needs vary with climate, activity, health
          conditions and pregnancy. Drinking to thirst is a reasonable guide for most healthy adults.
          If you have kidney, heart or fluid-balance conditions, follow your doctor&apos;s advice.
        </p>
      </Card>

      <HealthDisclaimer compact />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={reset}
        loading={busy}
        title="Reset today's water log?"
        description="All water entries for today will be deleted. Your previous days stay intact. This cannot be undone."
        confirmLabel="Reset today"
      />
    </div>
  );
}

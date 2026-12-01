"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Droplets, Plus, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function QuickWater({
  total,
  goal,
  date,
  className,
}: {
  total: number;
  goal: number;
  date: string;
  className?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(total);
  const [busy, setBusy] = useState(false);

  useEffect(() => setValue(total), [total]);

  async function add(amount: number) {
    setBusy(true);
    const previous = value;
    setValue((current) => current + amount);
    try {
      const response = await fetch("/api/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, amountMl: amount }),
      });
      if (!response.ok) throw new Error();
      const payload = await response.json();
      setValue(payload.data.total);
      toast.success(`Added ${amount} ml of water`);
      router.refresh();
    } catch {
      setValue(previous);
      toast.error("Could not add water. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function undo() {
    setBusy(true);
    try {
      const response = await fetch(`/api/water?date=${date}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      const payload = await response.json();
      setValue(payload.data.total);
      toast.success("Last water entry removed");
      router.refresh();
    } catch {
      toast.error("Nothing to undo for today.");
    } finally {
      setBusy(false);
    }
  }

  const pct = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;

  return (
    <Card className={cn("flex h-full flex-col p-5", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
            Hydration
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-ink-950 dark:text-white">
            {(value / 1000).toFixed(2)}
            <span className="ml-1 text-[11px] font-medium text-ink-400">
              / {(goal / 1000).toFixed(1)} L
            </span>
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
          <Droplets className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar value={value} max={goal} color="#0ea5e9" height={8} />
        <p className="mt-2 text-[11px] text-ink-400">
          {pct >= 100 ? "Daily goal reached — nicely done." : `${Math.round(pct)}% of your daily goal`}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[250, 500, 750].map((amount) => (
          <button
            key={amount}
            type="button"
            disabled={busy}
            onClick={() => add(amount)}
            className="flex h-9 items-center justify-center gap-1 rounded-lg border border-sky-100 bg-sky-50/60 text-[11px] font-semibold text-sky-700 transition hover:bg-sky-100 disabled:opacity-60 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20"
          >
            <Plus className="h-3 w-3" /> {amount}
          </button>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between pt-4">
        <Button variant="ghost" size="sm" onClick={undo} disabled={busy} className="px-2">
          <Undo2 className="h-3.5 w-3.5" /> Undo
        </Button>
        <Link
          href="/water"
          className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300"
        >
          Full tracker
        </Link>
      </div>
    </Card>
  );
}

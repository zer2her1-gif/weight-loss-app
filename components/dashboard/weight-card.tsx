import Link from "next/link";
import { ArrowRight, Scale, Target, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export function WeightCard({
  current,
  target,
  start,
  lost,
  remaining,
  progress,
}: {
  current: number;
  target: number;
  start: number;
  lost: number;
  remaining: number;
  progress: number;
}) {
  const achieved = remaining <= 0.1;

  return (
    <Card className="relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
            Weight goal
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <p className="font-display text-[38px] font-extrabold leading-none tracking-tight text-ink-950 dark:text-white">
              {current.toFixed(1)}
            </p>
            <span className="text-sm font-medium text-ink-400">kg</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-400">
            Target {target.toFixed(1)} kg
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
          <Scale className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-500 dark:text-ink-300">Progress</span>
          <span className="font-semibold text-brand-700 dark:text-brand-300">
            {Math.min(100, Math.max(0, progress)).toFixed(0)}%
          </span>
        </div>
        <ProgressBar value={progress} max={100} height={9} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-ink-50/70 p-3 dark:bg-white/[0.03]">
          <div className="flex items-center gap-1.5 text-ink-400">
            <TrendingDown className="h-3.5 w-3.5" />
            <p className="text-[10px] font-medium">Lost so far</p>
          </div>
          <p className="mt-1 text-[15px] font-bold text-ink-950 dark:text-white">
            {lost.toFixed(1)} kg
          </p>
        </div>
        <div className="rounded-xl bg-ink-50/70 p-3 dark:bg-white/[0.03]">
          <div className="flex items-center gap-1.5 text-ink-400">
            <Target className="h-3.5 w-3.5" />
            <p className="text-[10px] font-medium">To go</p>
          </div>
          <p className="mt-1 text-[15px] font-bold text-ink-950 dark:text-white">
            {achieved ? "Reached" : `${remaining.toFixed(1)} kg`}
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-ink-100 pt-4 dark:border-white/[0.06]">
        {achieved ? (
          <Badge tone="brand">Goal range reached</Badge>
        ) : (
          <span className="text-[11px] text-ink-400">Started at {start.toFixed(1)} kg</span>
        )}
        <Link
          href="/weight"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          Details <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}

import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function HealthDisclaimer({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-ink-100 bg-ink-50/70 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]",
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-400 dark:text-ink-400" />
      <p className="text-[11px] leading-relaxed text-ink-500 dark:text-ink-400">
        {compact
          ? "Calorie, BMI and progress figures are estimates. Vitalis is not medical advice — speak with a qualified professional for personal guidance."
          : "Calorie targets, BMI and progress timelines are estimates based on standard formulas and may not reflect your individual needs. Vitalis is an educational tracking tool, not medical advice. If you are pregnant, under 18, managing a medical condition, or feel unwell, consult a qualified healthcare professional before changing your diet or activity."}
      </p>
    </div>
  );
}

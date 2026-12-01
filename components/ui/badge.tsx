import { cn } from "@/lib/utils";

type Tone = "brand" | "sky" | "amber" | "violet" | "rose" | "ink" | "outline";

const tones: Record<Tone, string> = {
  brand:
    "bg-brand-50 text-brand-700 border-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:border-brand-500/20",
  sky: "bg-sky-50 text-sky-700 border-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20",
  amber:
    "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
  violet:
    "bg-violet-50 text-violet-700 border-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
  rose: "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20",
  ink: "bg-ink-100 text-ink-700 border-ink-200 dark:bg-white/10 dark:text-ink-100 dark:border-white/10",
  outline:
    "bg-transparent text-ink-600 border-ink-200 dark:text-ink-300 dark:border-white/15",
};

export function Badge({
  children,
  tone = "outline",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

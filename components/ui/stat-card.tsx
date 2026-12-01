import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

type Tone = "brand" | "sky" | "amber" | "violet" | "rose" | "ink";

const tones: Record<Tone, { icon: string; ring: string }> = {
  brand: {
    icon: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300",
    ring: "hover:border-brand-200 dark:hover:border-brand-500/30",
  },
  sky: {
    icon: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
    ring: "hover:border-sky-200 dark:hover:border-sky-500/30",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    ring: "hover:border-amber-200 dark:hover:border-amber-500/30",
  },
  violet: {
    icon: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
    ring: "hover:border-violet-200 dark:hover:border-violet-500/30",
  },
  rose: {
    icon: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
    ring: "hover:border-rose-200 dark:hover:border-rose-500/30",
  },
  ink: {
    icon: "bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-100",
    ring: "hover:border-ink-200 dark:hover:border-white/20",
  },
};

export function StatCard({
  label,
  value,
  unit,
  sub,
  icon,
  tone = "brand",
  href,
  className,
}: {
  label: string;
  value: string | number;
  unit?: string;
  sub?: string;
  icon: React.ReactNode;
  tone?: Tone;
  href?: string;
  className?: string;
}) {
  const content = (
    <div
      className={cn(
        "surface group h-full p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-5",
        tones[tone].ring,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tones[tone].icon)}>
          {icon}
        </div>
        {href ? (
          <ArrowUpRight className="h-4 w-4 text-ink-300 transition group-hover:text-ink-500 dark:text-ink-500 dark:group-hover:text-ink-300" />
        ) : null}
      </div>
      <p className="mt-3 text-xs font-medium text-ink-500 dark:text-ink-300">{label}</p>
      <p className="mt-0.5 flex items-baseline gap-1 font-display text-2xl font-bold tracking-tight text-ink-950 dark:text-white">
        {value}
        {unit ? (
          <span className="text-xs font-medium text-ink-400 dark:text-ink-400">{unit}</span>
        ) : null}
      </p>
      {sub ? <p className="mt-1 text-[11px] text-ink-400 dark:text-ink-400">{sub}</p> : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }
  return content;
}

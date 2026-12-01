import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 px-6 py-10 text-center dark:border-white/10",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-50 text-ink-400 dark:bg-white/[0.04] dark:text-ink-300">
        {icon}
      </div>
      <p className="mt-3 text-sm font-semibold text-ink-800 dark:text-white">{title}</p>
      <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

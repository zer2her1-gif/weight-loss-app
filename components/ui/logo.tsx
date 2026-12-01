import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
  size = "md",
}: {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const box = size === "sm" ? "h-8 w-8 rounded-[10px]" : size === "lg" ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-xl";
  const icon = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-[18px] w-[18px]";
  const text = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-[0_8px_20px_-8px_rgba(30,125,86,0.8)]",
          box
        )}
      >
        <svg viewBox="0 0 24 24" fill="none" className={icon} aria-hidden="true">
          <path
            d="M12 20.5c-3.4 0-6.2-2.6-6.2-6.1 0-4.2 4.4-6.3 6.2-10.9 1.8 4.6 6.2 6.7 6.2 10.9 0 3.5-2.8 6.1-6.2 6.1Z"
            fill="currentColor"
            opacity="0.22"
          />
          <path
            d="M12 20.5c-3.4 0-6.2-2.6-6.2-6.1 0-4.2 4.4-6.3 6.2-10.9 1.8 4.6 6.2 6.7 6.2 10.9 0 3.5-2.8 6.1-6.2 6.1Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M8.4 14.6h2l1.2-2.3 1.4 3.4 1.1-2.1h1.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showText ? (
        <span className={cn("font-display font-bold tracking-tight text-ink-950 dark:text-white", text)}>
          Vitalis
        </span>
      ) : null}
    </div>
  );
}

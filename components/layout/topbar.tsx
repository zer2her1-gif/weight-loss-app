import Link from "next/link";
import { Plus } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "./user-menu";
import { Logo } from "@/components/ui/logo";
import type { User } from "@/lib/types";
import { fmtDate, todayISO } from "@/lib/utils";

export function Topbar({ user }: { user: User }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100/80 bg-[#f4f7f5]/85 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#070b0a]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3 lg:hidden">
          <Link href="/dashboard" aria-label="Vitalis dashboard">
            <Logo size="sm" showText={false} />
          </Link>
          <div>
            <p className="text-[11px] font-medium text-ink-400 dark:text-ink-400">
              {fmtDate(todayISO(), "EEEE")}
            </p>
            <p className="text-[13px] font-semibold leading-tight text-ink-900 dark:text-white">
              Hi, {user.name.split(" ")[0]}
            </p>
          </div>
        </div>

        <div className="hidden lg:block">
          <p className="text-[11px] font-medium text-ink-400 dark:text-ink-400">
            {fmtDate(todayISO(), "EEEE, d MMMM yyyy")}
          </p>
          <p className="text-[13px] font-semibold text-ink-800 dark:text-ink-100">
            Let&apos;s make today count.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/food?add=1"
            className="hidden h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-[13px] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(30,125,86,0.7)] transition hover:bg-brand-700 sm:inline-flex"
          >
            <Plus className="h-4 w-4" /> Add food
          </Link>
          <ThemeToggle />
          <UserMenu name={user.name} email={user.email} />
        </div>
      </div>
    </header>
  );
}

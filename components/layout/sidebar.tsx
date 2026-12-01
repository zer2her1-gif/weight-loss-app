"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Dumbbell,
  LayoutDashboard,
  Salad,
  Scale,
  Droplets,
  UserRound,
  UtensilsCrossed,
  HeartPulse,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn, initials } from "@/lib/utils";
import type { Profile, User } from "@/lib/types";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/food", label: "Food log", icon: UtensilsCrossed },
  { href: "/meals", label: "Meal plans", icon: Salad },
  { href: "/weight", label: "Weight", icon: Scale },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/water", label: "Water", icon: Droplets },
];

export function Sidebar({ user, profile }: { user: User; profile: Profile }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col border-r border-ink-100 bg-white/80 px-4 py-5 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0a0f0d]/90 lg:flex">
      <div className="px-2">
        <Link href="/dashboard" aria-label="Vitalis dashboard">
          <Logo />
        </Link>
      </div>

      <nav className="mt-8 flex flex-col gap-1" aria-label="Main navigation">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400 dark:text-ink-400">
          Track
        </p>
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn("nav-link", active && "nav-link-active")}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.3 : 2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-4 dark:border-brand-500/20 dark:from-brand-500/10 dark:to-transparent">
          <div className="flex items-center gap-2 text-brand-800 dark:text-brand-200">
            <HeartPulse className="h-4 w-4" />
            <p className="text-[12px] font-semibold">Small steps count</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
            Consistency beats perfection. Aim for progress you can keep, not a perfect week.
          </p>
          <Link
            href="/profile"
            className="mt-3 inline-flex text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            Your goals & preferences
          </Link>
        </div>

        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 rounded-2xl border border-ink-100 p-3 transition hover:bg-ink-50 dark:border-white/[0.07] dark:hover:bg-white/[0.04]",
            pathname === "/profile" && "bg-ink-50 dark:bg-white/[0.05]"
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-950 text-[12px] font-semibold text-white dark:bg-white dark:text-ink-950">
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ink-900 dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-ink-400 dark:text-ink-400">
              {profile.daily_calorie_goal ?? 0} kcal target
            </p>
          </div>
          <UserRound className="h-4 w-4 text-ink-300 dark:text-ink-500" />
        </Link>
      </div>
    </aside>
  );
}

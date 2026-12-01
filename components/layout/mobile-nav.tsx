"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Dumbbell,
  LayoutDashboard,
  Salad,
  Scale,
  Droplets,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/food", label: "Food", icon: UtensilsCrossed },
  { href: "/meals", label: "Meals", icon: Salad },
  { href: "/weight", label: "Weight", icon: Scale },
  { href: "/workouts", label: "Move", icon: Dumbbell },
  { href: "/water", label: "Water", icon: Droplets },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#0a0f0d]/95 lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid max-w-lg grid-cols-6">
        {ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                active
                  ? "text-brand-700 dark:text-brand-300"
                  : "text-ink-400 hover:text-ink-700 dark:text-ink-400 dark:hover:text-ink-200"
              )}
            >
              {active ? (
                <span className="absolute top-0 h-[2px] w-8 rounded-full bg-brand-500" />
              ) : null}
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 2} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

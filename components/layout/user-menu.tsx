"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Download, LogOut, UserRound, Settings2 } from "lucide-react";
import { initials } from "@/lib/utils";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-xl border border-ink-100 bg-white pl-1 pr-2.5 transition hover:bg-ink-50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-950 text-[11px] font-semibold text-white dark:bg-white dark:text-ink-950">
          {initials(name)}
        </span>
        <span className="hidden max-w-[90px] truncate text-[12px] font-semibold text-ink-800 dark:text-white sm:block">
          {name.split(" ")[0]}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift dark:border-white/10 dark:bg-[#0f1513]"
        >
          <div className="border-b border-ink-100 px-4 py-3 dark:border-white/[0.07]">
            <p className="truncate text-sm font-semibold text-ink-950 dark:text-white">{name}</p>
            <p className="truncate text-[11px] text-ink-400 dark:text-ink-400">{email}</p>
          </div>
          <div className="p-1.5">
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink-600 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
            >
              <UserRound className="h-4 w-4" /> Profile & goals
            </Link>
            <Link
              href="/profile#preferences"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink-600 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
            >
              <Settings2 className="h-4 w-4" /> Preferences
            </Link>
            <a
              href="/api/export"
              role="menuitem"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink-600 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/[0.06]"
            >
              <Download className="h-4 w-4" /> Export my data
            </a>
          </div>
          <div className="border-t border-ink-100 p-1.5 dark:border-white/[0.07]">
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" /> {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

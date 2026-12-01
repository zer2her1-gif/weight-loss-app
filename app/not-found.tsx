import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7f5] px-5 dark:bg-[#070b0a]">
      <div className="surface w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-300">
          404
        </p>
        <h1 className="mt-1 font-display text-xl font-bold text-ink-950 dark:text-white">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
          The link may be broken or the page may have moved. Head back to your dashboard to keep
          going.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

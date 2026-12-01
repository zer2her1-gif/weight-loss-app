"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="surface w-full max-w-md p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-ink-950 dark:text-white">
          Something went wrong
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
          We couldn&apos;t load this page. Your saved data is safe. Try again, and if the problem
          continues, sign out and back in.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
        {error.digest ? (
          <p className="mt-4 text-[10px] text-ink-300 dark:text-ink-500">Reference: {error.digest}</p>
        ) : null}
      </div>
    </div>
  );
}

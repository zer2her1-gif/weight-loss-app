import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/ui/logo";

const POINTS = [
  "A calorie target calculated for your body and goal",
  "Meal ideas built around Pakistani food and your preferences",
  "Weight, water and workout tracking in one calm dashboard",
  "No crash diets, no extreme restriction, no shame",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#0d2b21] via-brand-800 to-[#123f30] p-10 lg:flex lg:flex-col">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-400/20 blur-[100px]" />
            <div className="absolute -bottom-24 -left-10 h-80 w-80 rounded-full bg-emerald-300/10 blur-[100px]" />
            <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:26px_26px]" />
          </div>

          <Link href="/" className="relative flex items-center gap-2.5">
            <Logo showText={false} size="lg" />
            <span className="font-display text-2xl font-bold tracking-tight text-white">Vitalis</span>
          </Link>

          <div className="relative mt-auto max-w-md pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">
              Your everyday health companion
            </p>
            <h1 className="mt-3 font-display text-[38px] font-bold leading-[1.1] tracking-tight text-white">
              A plan you can actually keep.
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-brand-100/80">
              Track what matters, understand your progress, and make small changes that add up
              over time.
            </p>

            <ul className="mt-8 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[13px] text-brand-50/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Check className="h-3 w-3 text-brand-200" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
              <p className="text-[11px] leading-relaxed text-brand-100/70">
                Vitalis offers general wellness guidance and estimates only. It is not a
                substitute for medical advice from a qualified professional.
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex min-h-screen flex-col bg-[#f4f7f5] px-5 py-6 dark:bg-[#070b0a] sm:px-8">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-500 transition hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back home
            </Link>
            <ThemeToggle />
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[400px]">
              <div className="mb-8 flex items-center gap-2.5 lg:hidden">
                <Logo size="md" />
              </div>
              {children}
            </div>
          </div>

          <p className="text-center text-[11px] text-ink-400 dark:text-ink-500">
            © {new Date().getFullYear()} Vitalis · Made for sustainable habits
          </p>
        </div>
      </div>
    </ThemeProvider>
  );
}

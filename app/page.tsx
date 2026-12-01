import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  HeartPulse,
  LineChart,
  Salad,
  Scale,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  ChevronRight,
} from "lucide-react";
import { getCurrentUser, getProfile } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/ui/logo";
import { ProgressRing } from "@/components/ui/progress";

const FEATURES = [
  {
    icon: Flame,
    title: "Smart calorie tracking",
    text: "Log breakfast, lunch, dinner and snacks with protein, carbs and fats calculated for you.",
  },
  {
    icon: Salad,
    title: "Meal plans that fit you",
    text: "Balanced suggestions built around your calorie target, preferences and Pakistani favourites.",
  },
  {
    icon: Scale,
    title: "Weight & progress",
    text: "Record weigh-ins, see trends and understand BMI with honest, realistic guidance.",
  },
  {
    icon: Dumbbell,
    title: "Beginner home workouts",
    text: "No-equipment plans, walking targets and calories burned — mark them complete in a tap.",
  },
  {
    icon: Droplets,
    title: "Hydration made simple",
    text: "A personalised water goal with quick-add buttons and a clear daily history.",
  },
  {
    icon: LineChart,
    title: "Weekly insights",
    text: "See your calorie, activity and weight patterns so you can adjust without guessing.",
  },
];

const MEALS = [
  { name: "Daal, roti & salad", kcal: 515, tag: "Vegetarian" },
  { name: "Chicken & brown rice", kcal: 426, tag: "High protein" },
  { name: "Chana chaat plate", kcal: 291, tag: "Budget" },
  { name: "Egg & roti breakfast", kcal: 321, tag: "Quick" },
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) {
    const profile = getProfile(user.id);
    redirect(profile?.onboarded ? "/dashboard" : "/onboarding");
  }

  return (
    <ThemeProvider>
      <div className="relative min-h-screen overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-40 -top-32 h-[420px] w-[420px] rounded-full bg-brand-300/30 blur-[130px] dark:bg-brand-700/15" />
          <div className="absolute right-0 top-24 h-[360px] w-[360px] rounded-full bg-sky-300/25 blur-[130px] dark:bg-sky-800/10" />
          <div className="absolute bottom-0 left-1/3 h-[300px] w-[300px] rounded-full bg-amber-200/30 blur-[130px] dark:bg-amber-900/10" />
        </div>

        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-[13px] font-medium text-ink-600 dark:text-ink-300 md:flex">
            <a href="#features" className="transition hover:text-ink-950 dark:hover:text-white">
              Features
            </a>
            <a href="#meals" className="transition hover:text-ink-950 dark:hover:text-white">
              Meal ideas
            </a>
            <a href="#safety" className="transition hover:text-ink-950 dark:hover:text-white">
              Our approach
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden h-10 items-center rounded-xl px-3.5 text-[13px] font-semibold text-ink-700 transition hover:bg-white hover:shadow-soft dark:text-ink-200 dark:hover:bg-white/[0.06] sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(30,125,86,0.9)] transition hover:bg-brand-700"
            >
              Get started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main>
          <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-16">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-brand-800 shadow-soft backdrop-blur dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-200">
                <Sparkles className="h-3.5 w-3.5" />
                A calmer way to lose weight
              </div>
              <h1 className="mt-5 font-display text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink-950 dark:text-white sm:text-[56px]">
                Small changes.
                <br />
                <span className="bg-gradient-to-r from-brand-700 via-brand-500 to-emerald-400 bg-clip-text text-transparent">
                  Real results.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-500 dark:text-ink-300 sm:text-base">
                Track food, water, movement and weight in one place. Vitalis builds a
                personalised, realistic plan around the food you actually eat — including
                roti, daal, chicken, rice and chai.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-[14px] font-semibold text-white shadow-[0_16px_36px_-16px_rgba(30,125,86,0.95)] transition hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  Create your free plan <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white/80 px-6 text-[14px] font-semibold text-ink-800 backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                >
                  I already have an account
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-ink-500 dark:text-ink-400">
                {["No crash diets", "Real food, local favourites", "Your data stays yours"].map(
                  (item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[420px] animate-fade-up [animation-delay:120ms]">
              <div className="absolute -right-3 -top-4 z-20 rounded-2xl border border-ink-100 bg-white p-3 shadow-lift dark:border-white/10 dark:bg-[#101614]">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                    <Flame className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-medium text-ink-400">Calories left</p>
                    <p className="text-[15px] font-bold leading-tight text-ink-950 dark:text-white">
                      380 kcal
                    </p>
                  </div>
                </div>
              </div>

              <div className="surface relative overflow-hidden p-5 shadow-lift sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-ink-400">Today&apos;s progress</p>
                    <p className="font-display text-lg font-bold text-ink-950 dark:text-white">
                      You&apos;re doing well
                    </p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                    On track
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-5">
                  <ProgressRing value={1420} max={1800} size={132} stroke={11} label="1,420 of 1,800 calories">
                    <p className="font-display text-2xl font-extrabold text-ink-950 dark:text-white">
                      1,420
                    </p>
                    <p className="text-[10px] font-medium text-ink-400">of 1,800 kcal</p>
                  </ProgressRing>
                  <div className="flex-1 space-y-3">
                    {[
                      { label: "Protein", value: 78, color: "#e11d48" },
                      { label: "Carbs", value: 62, color: "#0284c7" },
                      { label: "Fat", value: 48, color: "#7c3aed" },
                    ].map((macro) => (
                      <div key={macro.label}>
                        <div className="mb-1 flex justify-between text-[10px] font-medium text-ink-500 dark:text-ink-300">
                          <span>{macro.label}</span>
                          <span>{macro.value}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${macro.value}%`, backgroundColor: macro.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-sky-50/80 p-3 dark:bg-sky-500/10">
                    <div className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                      <Droplets className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-semibold">Water</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-ink-950 dark:text-white">
                      1.8 <span className="text-[10px] font-medium text-ink-400">/ 2.5 L</span>
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky-100 dark:bg-sky-500/15">
                      <div className="h-full w-[72%] rounded-full bg-sky-500" />
                    </div>
                  </div>
                  <div className="rounded-2xl bg-brand-50/80 p-3 dark:bg-brand-500/10">
                    <div className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300">
                      <Dumbbell className="h-3.5 w-3.5" />
                      <span className="text-[10px] font-semibold">Movement</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-ink-950 dark:text-white">
                      32 <span className="text-[10px] font-medium text-ink-400">min today</span>
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100 dark:bg-brand-500/15">
                      <div className="h-full w-[64%] rounded-full bg-brand-500" />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-end gap-1 rounded-2xl bg-ink-50/70 p-3 dark:bg-white/[0.03]">
                  {[38, 52, 44, 66, 58, 72, 64].map((height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-md bg-gradient-to-t from-brand-200 to-brand-500 dark:from-brand-700 dark:to-brand-400"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
              </div>

              <div className="absolute -bottom-5 -left-3 z-20 flex items-center gap-2.5 rounded-2xl border border-ink-100 bg-white p-3 pr-4 shadow-lift dark:border-white/10 dark:bg-[#101614]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                  <Scale className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-medium text-ink-400">This month</p>
                  <p className="text-[15px] font-bold leading-tight text-ink-950 dark:text-white">
                    −2.4 kg
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            id="features"
            className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-8 lg:py-20"
          >
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-300">
                Everything in one place
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950 dark:text-white sm:text-4xl">
                A complete toolkit for everyday health
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-500 dark:text-ink-300">
                No complicated spreadsheets. Just clear numbers, gentle guidance and tools
                that fit into a real routine.
              </p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="surface group p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/10 dark:text-brand-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-[15px] font-semibold text-ink-950 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
                      {feature.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section id="meals" className="scroll-mt-20 px-5 py-14 sm:px-8 lg:py-20">
            <div className="mx-auto grid max-w-6xl items-center gap-10 rounded-[32px] border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-sky-50/60 p-6 dark:border-white/[0.07] dark:from-[#0c1512] dark:via-[#0a0f0d] dark:to-[#0a1013] sm:p-10 lg:grid-cols-2">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-brand-800 shadow-soft dark:bg-white/[0.06] dark:text-brand-200">
                  <UtensilsCrossed className="h-3.5 w-3.5" /> Food you already love
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-950 dark:text-white sm:text-4xl">
                  Healthy eating, without giving up desi food
                </h2>
                <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-ink-500 dark:text-ink-300">
                  Sensible portions of the meals you grew up with — not bland substitutes.
                  Filter by vegetarian, gluten free, dairy free or low carb, and build a
                  plan that fits your kitchen.
                </p>
                <ul className="mt-5 space-y-2.5 text-[13px] text-ink-600 dark:text-ink-200">
                  {[
                    "Balanced breakfast, lunch, dinner and snack ideas",
                    "Calories and macros shown for every meal",
                    "Save meals and add them to your food log in one tap",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MEALS.map((meal) => (
                  <div key={meal.name} className="surface p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                      <Salad className="h-4 w-4" />
                    </div>
                    <p className="mt-3 text-[13px] font-semibold text-ink-900 dark:text-white">
                      {meal.name}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-ink-500 dark:text-ink-300">
                        {meal.kcal} kcal
                      </span>
                      <span className="rounded-full bg-ink-50 px-2 py-0.5 text-ink-500 dark:bg-white/[0.05] dark:text-ink-300">
                        {meal.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="safety" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-8 lg:py-20">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink-950 dark:text-white sm:text-4xl">
                  Built around sustainable habits
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-ink-500 dark:text-ink-300">
                  Vitalis is a tracking and education tool, not a medical service. We avoid
                  extreme targets and encourage realistic progress.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: HeartPulse,
                    title: "No extreme restriction",
                    text: "Calorie targets never go below a sensible minimum, and we flag goals that may be unsafe.",
                  },
                  {
                    icon: Scale,
                    title: "Honest estimates",
                    text: "Calories, BMI and timelines are estimates — your body and circumstances are unique.",
                  },
                  {
                    icon: LineChart,
                    title: "Progress, not perfection",
                    text: "Weekly trends matter more than any single meal or weigh-in.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Professional care",
                    text: "If you have a medical condition, are pregnant, or feel unwell, speak with a qualified professional.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="surface p-4">
                      <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                      <p className="mt-2.5 text-[13px] font-semibold text-ink-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-500 dark:text-ink-300">
                        {item.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="px-5 pb-20 sm:px-8">
            <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-600 px-6 py-12 text-center shadow-[0_30px_80px_-40px_rgba(20,66,50,0.8)] sm:px-10">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Start with one day. Then make it a habit.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-brand-50/90">
                Set your goal, get a personalised calorie target and begin tracking in minutes.
              </p>
              <Link
                href="/register"
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-[14px] font-semibold text-brand-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
              >
                Create your free account <ChevronRight className="h-4 w-4" />
              </Link>
              <p className="mt-4 text-[11px] text-brand-100/80">
                Free to use. No credit card required.
              </p>
            </div>
          </section>
        </main>

        <footer className="border-t border-ink-100 dark:border-white/[0.06]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8">
            <Logo size="sm" />
            <p className="max-w-md text-center text-[11px] leading-relaxed text-ink-400 dark:text-ink-500 sm:text-left">
              Vitalis supports healthy lifestyle changes. It does not provide medical advice,
              diagnosis or treatment. Always consult a qualified healthcare professional for
              personal guidance.
            </p>
            <p className="text-[11px] text-ink-400 dark:text-ink-500">
              © {new Date().getFullYear()} Vitalis
            </p>
          </div>
        </footer>
      </div>
    </ThemeProvider>
  );
}

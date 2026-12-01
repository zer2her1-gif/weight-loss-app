"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  HeartPulse,
  Salad,
  Scale,
  Sparkles,
  Target,
  UserRound,
  Droplets,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { calculatePlan, ACTIVITY_LABELS, WEEKLY_GOALS } from "@/lib/nutrition";
import { PREFERENCES, RESTRICTIONS, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/form";
import { ProgressBar } from "@/components/ui/progress";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import type { ActivityLevel, Gender, Goal } from "@/lib/types";

const STEPS = [
  { title: "About you", description: "The basics we need for an accurate estimate.", icon: UserRound },
  { title: "Your goal", description: "Choose a target that feels realistic.", icon: Target },
  { title: "Food preferences", description: "So meal ideas fit your kitchen.", icon: Salad },
  { title: "Your plan", description: "Review and start tracking.", icon: Sparkles },
];

export function OnboardingWizard({ name }: { name: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [age, setAge] = useState("30");
  const [gender, setGender] = useState<Gender>("female");
  const [heightCm, setHeightCm] = useState("165");
  const [weightKg, setWeightKg] = useState("80");
  const [targetWeightKg, setTargetWeightKg] = useState("70");
  const [goal, setGoal] = useState<Goal>("lose");
  const [weeklyGoalKg, setWeeklyGoalKg] = useState(0.5);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("light");
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<string[]>(["pakistani"]);

  const plan = useMemo(() => {
    const ageNum = Number(age);
    const heightNum = Number(heightCm);
    const weightNum = Number(weightKg);
    const targetNum = Number(targetWeightKg);
    if (!ageNum || !heightNum || !weightNum || !targetNum) return null;
    return calculatePlan({
      gender,
      age: ageNum,
      heightCm: heightNum,
      weightKg: weightNum,
      targetWeightKg: targetNum,
      activityLevel,
      weeklyGoalKg,
      goal,
    });
  }, [age, gender, heightCm, weightKg, targetWeightKg, activityLevel, weeklyGoalKg, goal]);

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function validateStep(current: number): boolean {
    const next: Record<string, string> = {};
    if (current === 0) {
      const a = Number(age);
      const h = Number(heightCm);
      const w = Number(weightKg);
      if (!a || a < 13 || a > 100) next.age = "Enter an age between 13 and 100";
      if (!h || h < 120 || h > 250) next.height = "Enter a height between 120 and 250 cm";
      if (!w || w < 30 || w > 350) next.weight = "Enter a weight between 30 and 350 kg";
    }
    if (current === 1) {
      const t = Number(targetWeightKg);
      const w = Number(weightKg);
      if (!t || t < 30 || t > 350) next.target = "Enter a target between 30 and 350 kg";
      else if (goal === "lose" && t >= w)
        next.target = "Your target should be lower than your current weight";
      else if (goal === "gain" && t <= w)
        next.target = "Your target should be higher than your current weight for a gain goal";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  }

  async function submit() {
    if (!validateStep(0) || !validateStep(1)) {
      setStep(0);
      return;
    }
    setSaving(true);
    setServerError(null);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(age),
          gender,
          heightCm: Number(heightCm),
          weightKg: Number(weightKg),
          targetWeightKg: Number(targetWeightKg),
          activityLevel,
          weeklyGoalKg,
          goal,
          dietaryRestrictions: restrictions,
          foodPreferences: preferences,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setServerError(payload.error ?? "Could not save your plan. Please try again.");
        return;
      }
      toast.success("Your plan is ready. Welcome to Vitalis!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Could not connect. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 dark:text-brand-300">
            Setup · {step + 1} of {STEPS.length}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-950 dark:text-white">
            Let&apos;s build your plan, {name.split(" ")[0]}.
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
            Takes about two minutes. You can change everything later.
          </p>

          <div className="mt-7 space-y-1">
            {STEPS.map((item, index) => {
              const Icon = item.icon;
              const done = index < step;
              const active = index === step;
              return (
                <div
                  key={item.title}
                  className={cn(
                    "flex items-start gap-3 rounded-xl px-3 py-3 transition",
                    active && "bg-white shadow-soft dark:bg-white/[0.05]"
                  )}
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                      done
                        ? "border-brand-600 bg-brand-600 text-white"
                        : active
                          ? "border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"
                          : "border-ink-200 text-ink-400 dark:border-white/10 dark:text-ink-500"
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  </div>
                  <div>
                    <p
                      className={cn(
                        "text-[13px] font-semibold",
                        active
                          ? "text-ink-950 dark:text-white"
                          : "text-ink-500 dark:text-ink-400"
                      )}
                    >
                      {item.title}
                    </p>
                    {active ? (
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400 dark:text-ink-400">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <HealthDisclaimer className="mt-8" compact />
        </div>
      </aside>

      <div>
        <div className="mb-5 lg:hidden">
          <div className="flex items-center justify-between text-[11px] font-medium text-ink-500 dark:text-ink-300">
            <span>
              Step {step + 1} of {STEPS.length} · {STEPS[step].title}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <ProgressBar value={progress} max={100} className="mt-2" height={6} />
        </div>

        <div className="surface overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-5 dark:border-white/[0.06] sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                {(() => {
                  const Icon = STEPS[step].icon;
                  return <Icon className="h-5 w-5" />;
                })()}
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-ink-950 dark:text-white">
                  {STEPS[step].title}
                </h1>
                <p className="text-[12px] text-ink-500 dark:text-ink-300">
                  {STEPS[step].description}
                </p>
              </div>
            </div>
            <div className="mt-4 hidden lg:block">
              <ProgressBar value={progress} max={100} height={5} />
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === 0 ? (
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="age">Age</Label>
                        <Input
                          id="age"
                          type="number"
                          inputMode="numeric"
                          value={age}
                          onChange={(event) => setAge(event.target.value)}
                          placeholder="30"
                        />
                        <FieldError>{errors.age}</FieldError>
                      </div>
                      <div>
                        <Label htmlFor="height">Height (cm)</Label>
                        <Input
                          id="height"
                          type="number"
                          inputMode="decimal"
                          value={heightCm}
                          onChange={(event) => setHeightCm(event.target.value)}
                          placeholder="165"
                        />
                        <FieldError>{errors.height}</FieldError>
                      </div>
                    </div>

                    <div>
                      <Label>Gender</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { value: "female", label: "Female" },
                            { value: "male", label: "Male" },
                            { value: "other", label: "Other" },
                          ] as const
                        ).map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setGender(option.value)}
                            className={cn(
                              "h-11 rounded-xl border text-[13px] font-semibold transition",
                              gender === option.value
                                ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-200"
                                : "border-ink-200 text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/[0.05]"
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                      <p className="mt-1.5 text-[11px] text-ink-400">
                        Used only for estimating resting energy needs.
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="weight">Current weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        inputMode="decimal"
                        value={weightKg}
                        onChange={(event) => setWeightKg(event.target.value)}
                        placeholder="80"
                      />
                      <FieldError>{errors.weight}</FieldError>
                    </div>

                    {Number(weightKg) > 0 && Number(heightCm) > 0 && plan ? (
                      <div className="rounded-xl bg-ink-50/70 p-3.5 text-[12px] text-ink-500 dark:bg-white/[0.03] dark:text-ink-300">
                        Your current BMI estimate is{" "}
                        <span className="font-semibold text-ink-800 dark:text-white">
                          {plan.bmi}
                        </span>{" "}
                        ({plan.bmiCategory.toLowerCase()}). BMI is a rough screening measure and
                        has limitations.
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="space-y-5">
                    <div>
                      <Label>What is your main goal?</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { value: "lose", label: "Lose weight" },
                            { value: "maintain", label: "Maintain" },
                            { value: "gain", label: "Gain weight" },
                          ] as const
                        ).map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setGoal(option.value)}
                            className={cn(
                              "h-11 rounded-xl border text-[13px] font-semibold transition",
                              goal === option.value
                                ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-200"
                                : "border-ink-200 text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/[0.05]"
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="target">Target weight (kg)</Label>
                      <Input
                        id="target"
                        type="number"
                        inputMode="decimal"
                        value={targetWeightKg}
                        onChange={(event) => setTargetWeightKg(event.target.value)}
                      />
                      <FieldError>{errors.target}</FieldError>
                      {plan && plan.targetBmi > 0 && plan.targetBmi < 18.5 ? (
                        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          This target is below a healthy BMI range. Consider a higher target.
                        </p>
                      ) : null}
                    </div>

                    {goal === "lose" ? (
                      <div>
                        <Label>How quickly would you like to lose weight?</Label>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {WEEKLY_GOALS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setWeeklyGoalKg(option.value)}
                              className={cn(
                                "flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition",
                                weeklyGoalKg === option.value
                                  ? "border-brand-500 bg-brand-50 dark:border-brand-500/40 dark:bg-brand-500/10"
                                  : "border-ink-200 hover:bg-ink-50 dark:border-white/10 dark:hover:bg-white/[0.05]"
                              )}
                            >
                              <div>
                                <p className="text-[13px] font-semibold text-ink-900 dark:text-white">
                                  {option.label}
                                </p>
                                <p className="text-[11px] text-ink-400">{option.note}</p>
                              </div>
                              {weeklyGoalKg === option.value ? (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                                  <Check className="h-3 w-3" />
                                </span>
                              ) : null}
                            </button>
                          ))}
                        </div>
                        <p className="mt-1.5 text-[11px] text-ink-400">
                          We cap targets for safety and never recommend crash dieting.
                        </p>
                      </div>
                    ) : null}

                    <div>
                      <Label htmlFor="activity">Activity level</Label>
                      <select
                        id="activity"
                        className="field"
                        value={activityLevel}
                        onChange={(event) => setActivityLevel(event.target.value as ActivityLevel)}
                      >
                        {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-6">
                    <div>
                      <Label>Dietary restrictions</Label>
                      <p className="mb-2 text-[11px] text-ink-400">
                        Select any that apply. Meal suggestions will respect them.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {RESTRICTIONS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggle(restrictions, item.id, setRestrictions)}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[12px] font-medium transition",
                              restrictions.includes(item.id)
                                ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-200"
                                : "border-ink-200 text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/[0.05]"
                            )}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Food preferences</Label>
                      <p className="mb-2 text-[11px] text-ink-400">
                        Helps us prioritise the meals you&apos;ll actually enjoy.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {PREFERENCES.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggle(preferences, item.id, setPreferences)}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[12px] font-medium transition",
                              preferences.includes(item.id)
                                ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-200"
                                : "border-ink-200 text-ink-600 hover:bg-ink-50 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/[0.05]"
                            )}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-brand-50/60 p-4 dark:bg-brand-500/[0.07]">
                      <div className="flex items-center gap-2 text-brand-800 dark:text-brand-200">
                        <Salad className="h-4 w-4" />
                        <p className="text-[12px] font-semibold">Built around real food</p>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
                        Our meal library includes roti, daal, chicken, rice, eggs, yogurt and
                        vegetables, with vegetarian and vegan options. You can regenerate
                        suggestions any time.
                      </p>
                    </div>
                  </div>
                ) : null}

                {step === 3 && plan ? (
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-600 p-5 text-white shadow-glow">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-medium text-brand-100">
                            Your daily calorie target
                          </p>
                          <p className="mt-1 font-display text-4xl font-extrabold tracking-tight">
                            {plan.calories}
                            <span className="ml-1 text-sm font-medium text-brand-100">kcal</span>
                          </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                          <Flame className="h-6 w-6" />
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                        {[
                          { label: "Protein", value: `${plan.protein} g` },
                          { label: "Carbs", value: `${plan.carbs} g` },
                          { label: "Fat", value: `${plan.fat} g` },
                        ].map((macro) => (
                          <div key={macro.label} className="rounded-xl bg-white/10 px-2 py-2">
                            <p className="text-[10px] font-medium text-brand-100">{macro.label}</p>
                            <p className="text-[13px] font-bold">{macro.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { icon: Scale, label: "BMI now", value: String(plan.bmi) },
                        { icon: Target, label: "Target BMI", value: String(plan.targetBmi) },
                        { icon: Droplets, label: "Water goal", value: `${(plan.waterMl / 1000).toFixed(1)} L` },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="surface-muted p-3.5">
                            <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                            <p className="mt-2 text-[10px] font-medium text-ink-400">{item.label}</p>
                            <p className="text-[15px] font-bold text-ink-950 dark:text-white">
                              {item.value}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid gap-2 text-[12px] sm:grid-cols-2">
                      <div className="flex items-center gap-2 rounded-xl bg-ink-50/70 px-3 py-2.5 dark:bg-white/[0.03]">
                        <Activity className="h-4 w-4 text-ink-400" />
                        <span className="text-ink-500 dark:text-ink-300">
                          Resting burn est.{" "}
                          <span className="font-semibold text-ink-800 dark:text-white">
                            {plan.bmr} kcal
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-ink-50/70 px-3 py-2.5 dark:bg-white/[0.03]">
                        <HeartPulse className="h-4 w-4 text-ink-400" />
                        <span className="text-ink-500 dark:text-ink-300">
                          Daily burn est.{" "}
                          <span className="font-semibold text-ink-800 dark:text-white">
                            {plan.tdee} kcal
                          </span>
                        </span>
                      </div>
                    </div>

                    {plan.warnings.length > 0 ? (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
                        <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                          <AlertTriangle className="h-4 w-4" />
                          <p className="text-[12px] font-semibold">Please review</p>
                        </div>
                        <ul className="mt-2 space-y-1.5">
                          {plan.warnings.map((warning) => (
                            <li
                              key={warning}
                              className="flex items-start gap-1.5 text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/90"
                            >
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                              {warning}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <HealthDisclaimer />

                    {serverError ? (
                      <p className="rounded-xl bg-rose-50 px-3.5 py-3 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                        {serverError}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-ink-100 pt-5 dark:border-white/[0.06]">
              <Button
                variant="ghost"
                onClick={() => setStep((value) => Math.max(value - 1, 0))}
                disabled={step === 0 || saving}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              {step < STEPS.length - 1 ? (
                <Button onClick={goNext}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={submit} loading={saving}>
                  Start my plan <Check className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

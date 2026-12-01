"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  Download,
  Droplets,
  Flame,
  Lock,
  LogOut,
  Mail,
  Salad,
  Scale,
  ShieldCheck,
  Target,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, FieldError } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { HealthDisclaimer } from "@/components/health-disclaimer";
import { ACTIVITY_LABELS, calculatePlan, WEEKLY_GOALS } from "@/lib/nutrition";
import { cn, fmtDate, PREFERENCES, RESTRICTIONS } from "@/lib/utils";
import type { ActivityLevel, Gender, Goal, Profile, User } from "@/lib/types";

const GOALS: { value: Goal; label: string }[] = [
  { value: "lose", label: "Lose weight" },
  { value: "maintain", label: "Maintain" },
  { value: "gain", label: "Gain weight" },
];

export function ProfileForm({ user, profile }: { user: User; profile: Profile }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(profile.age ? String(profile.age) : "");
  const [gender, setGender] = useState<Gender>(profile.gender ?? "female");
  const [heightCm, setHeightCm] = useState(profile.height_cm ? String(profile.height_cm) : "");
  const [weightKg, setWeightKg] = useState(
    profile.current_weight_kg ? String(profile.current_weight_kg) : ""
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    profile.target_weight_kg ? String(profile.target_weight_kg) : ""
  );
  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [weeklyGoalKg, setWeeklyGoalKg] = useState(profile.weekly_goal_kg ?? 0.5);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile.activity_level ?? "light"
  );
  const [weeklyWorkoutGoal, setWeeklyWorkoutGoal] = useState(
    String(profile.weekly_workout_goal ?? 5)
  );
  const [restrictions, setRestrictions] = useState<string[]>(profile.dietary_restrictions);
  const [preferences, setPreferences] = useState<string[]>(profile.food_preferences);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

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

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Enter your name";
    const ageNum = Number(age);
    const heightNum = Number(heightCm);
    const weightNum = Number(weightKg);
    const targetNum = Number(targetWeightKg);
    if (!ageNum || ageNum < 13 || ageNum > 100) next.age = "Enter an age between 13 and 100";
    if (!heightNum || heightNum < 120 || heightNum > 250)
      next.height = "Enter a height between 120 and 250 cm";
    if (!weightNum || weightNum < 30 || weightNum > 350)
      next.weight = "Enter a weight between 30 and 350 kg";
    if (!targetNum || targetNum < 30 || targetNum > 350)
      next.target = "Enter a target between 30 and 350 kg";
    else if (goal === "lose" && targetNum >= weightNum)
      next.target = "For weight loss, your target should be lower than your current weight";
    else if (goal === "gain" && targetNum <= weightNum)
      next.target = "For weight gain, your target should be higher than your current weight";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setServerError(null);
    if (!validate()) {
      document.getElementById("goal")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          age: Number(age),
          gender,
          heightCm: Number(heightCm),
          weightKg: Number(weightKg),
          targetWeightKg: Number(targetWeightKg),
          activityLevel,
          weeklyGoalKg,
          goal,
          weeklyWorkoutGoal: Number(weeklyWorkoutGoal),
          dietaryRestrictions: restrictions,
          foodPreferences: preferences,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setServerError(payload.error ?? "Could not save your profile.");
        if (payload.fieldErrors) setErrors(payload.fieldErrors);
        return;
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
      toast.success("Profile and goals updated");
      router.refresh();
    } catch {
      setServerError("Could not connect. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setPasswordSaving(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setPasswordError(payload.error ?? "Could not update your password.");
        return;
      }
      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError("Could not connect. Please try again.");
    } finally {
      setPasswordSaving(false);
    }
  }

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
    <div className="space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Profile & goals"
        description="Keep your details current so your calorie target and meal ideas stay useful."
        actions={
          <Button type="submit" form="profile-form" loading={saving}>
            <Check className="h-4 w-4" /> Save changes
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
        <form id="profile-form" onSubmit={save} className="space-y-4" noValidate>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-ink-950 dark:text-white">Account</h2>
                <p className="text-[11px] text-ink-400">Member since {fmtDate(user.created_at.slice(0, 10), "d MMM yyyy")}</p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                />
                <FieldError>{errors.name}</FieldError>
              </div>
              <div>
                <Label htmlFor="profile-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <Input id="profile-email" value={user.email} readOnly className="pl-10 opacity-70" />
                </div>
                <p className="mt-1.5 text-[11px] text-ink-400">
                  Email changes are not available in this version.
                </p>
              </div>
            </div>
          </Card>

          <Card className="scroll-mt-24 p-5" id="goal">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-ink-950 dark:text-white">Body & goal</h2>
                <p className="text-[11px] text-ink-400">
                  Changing your weight also records a weigh-in for today.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-age">Age</Label>
                <Input
                  id="profile-age"
                  type="number"
                  min={13}
                  max={100}
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                />
                <FieldError>{errors.age}</FieldError>
              </div>
              <div>
                <Label htmlFor="profile-gender">Gender</Label>
                <Select
                  id="profile-gender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value as Gender)}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="profile-height">Height (cm)</Label>
                <Input
                  id="profile-height"
                  type="number"
                  step={0.5}
                  value={heightCm}
                  onChange={(event) => setHeightCm(event.target.value)}
                />
                <FieldError>{errors.height}</FieldError>
              </div>
              <div>
                <Label htmlFor="profile-weight">Current weight (kg)</Label>
                <Input
                  id="profile-weight"
                  type="number"
                  step={0.1}
                  value={weightKg}
                  onChange={(event) => setWeightKg(event.target.value)}
                />
                <FieldError>{errors.weight}</FieldError>
              </div>
            </div>

            <div className="mt-4">
              <Label>Main goal</Label>
              <div className="grid grid-cols-3 gap-2">
                {GOALS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setGoal(option.value)}
                    className={cn(
                      "h-11 rounded-xl border text-[12px] font-semibold transition",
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

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-target">Target weight (kg)</Label>
                <Input
                  id="profile-target"
                  type="number"
                  step={0.1}
                  value={targetWeightKg}
                  onChange={(event) => setTargetWeightKg(event.target.value)}
                />
                <FieldError>{errors.target}</FieldError>
              </div>
              <div>
                <Label htmlFor="profile-pace">Weekly pace</Label>
                <Select
                  id="profile-pace"
                  value={String(weeklyGoalKg)}
                  onChange={(event) => setWeeklyGoalKg(Number(event.target.value))}
                  disabled={goal !== "lose"}
                >
                  {WEEKLY_GOALS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} — {option.note}
                    </option>
                  ))}
                </Select>
                {goal !== "lose" ? (
                  <p className="mt-1.5 text-[11px] text-ink-400">
                    Pace only applies to a weight-loss goal.
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-activity">Activity level</Label>
                <Select
                  id="profile-activity"
                  value={activityLevel}
                  onChange={(event) => setActivityLevel(event.target.value as ActivityLevel)}
                >
                  {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="profile-workouts">Weekly workout goal</Label>
                <Select
                  id="profile-workouts"
                  value={weeklyWorkoutGoal}
                  onChange={(event) => setWeeklyWorkoutGoal(event.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                    <option key={value} value={value}>
                      {value} workout{value === 1 ? "" : "s"} per week
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </Card>

          <Card className="scroll-mt-24 p-5" id="preferences">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                <Salad className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-ink-950 dark:text-white">
                  Food preferences
                </h2>
                <p className="text-[11px] text-ink-400">Used to personalise meal suggestions.</p>
              </div>
            </div>

            <div className="mt-4">
              <Label>Dietary restrictions</Label>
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

            <div className="mt-5">
              <Label>Preferences</Label>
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
          </Card>

          {serverError ? (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-[12px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {serverError}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              <Check className="h-4 w-4" /> {saved ? "Saved" : "Save changes"}
            </Button>
          </div>
        </form>

        <aside className="space-y-4">
          <Card className="sticky top-24 p-5">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <h2 className="text-[14px] font-semibold text-ink-950 dark:text-white">Live plan preview</h2>
            </div>
            {plan ? (
              <>
                <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-600 p-4 text-white">
                  <p className="text-[10px] font-medium text-brand-100">Daily calorie target</p>
                  <p className="font-display text-3xl font-extrabold tracking-tight">
                    {plan.calories}
                    <span className="ml-1 text-[11px] font-medium text-brand-100">kcal</span>
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                    {[
                      { label: "P", value: plan.protein },
                      { label: "C", value: plan.carbs },
                      { label: "F", value: plan.fat },
                    ].map((macro) => (
                      <div key={macro.label} className="rounded-lg bg-white/10 py-1.5">
                        <p className="text-[9px] text-brand-100">{macro.label}</p>
                        <p className="text-[12px] font-bold">{macro.value}g</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { icon: Scale, label: "BMI", value: String(plan.bmi) },
                    { icon: Droplets, label: "Water", value: `${(plan.waterMl / 1000).toFixed(1)}L` },
                    { icon: Activity, label: "TDEE", value: String(plan.tdee) },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="rounded-xl bg-ink-50/70 p-2 text-center dark:bg-white/[0.03]">
                        <Icon className="mx-auto h-3.5 w-3.5 text-ink-400" />
                        <p className="mt-1 text-[9px] text-ink-400">{item.label}</p>
                        <p className="text-[11px] font-bold text-ink-900 dark:text-white">{item.value}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-ink-50/70 px-3 py-2 text-[10px] dark:bg-white/[0.03]">
                  <span className="text-ink-400">Target BMI</span>
                  <Badge tone={plan.targetBmi < 18.5 ? "amber" : "brand"}>{plan.targetBmi}</Badge>
                </div>

                {plan.warnings.length > 0 ? (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
                    <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <p className="text-[11px] font-semibold">Please review</p>
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {plan.warnings.map((warning) => (
                        <li
                          key={warning}
                          className="text-[10px] leading-relaxed text-amber-800/90 dark:text-amber-200/90"
                        >
                          • {warning}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <Button type="submit" form="profile-form" className="mt-4 w-full" loading={saving}>
                  <Check className="h-4 w-4" /> Save changes
                </Button>
              </>
            ) : (
              <p className="mt-3 text-[12px] text-ink-400">
                Fill in your age, height, weight and target to preview your plan.
              </p>
            )}

            <HealthDisclaimer compact className="mt-4" />
          </Card>

          <Card className="p-5" id="security">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-ink-500 dark:text-ink-300" />
              <h2 className="text-[14px] font-semibold text-ink-950 dark:text-white">Password</h2>
            </div>
            <form onSubmit={changePassword} className="mt-3 space-y-3">
              <div>
                <Label htmlFor="current-password">Current password</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </div>
              {passwordError ? (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{passwordError}</p>
              ) : null}
              <Button type="submit" variant="secondary" size="sm" className="w-full" loading={passwordSaving}>
                Update password
              </Button>
            </form>
          </Card>

          <Card className="p-5" id="data">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-ink-500 dark:text-ink-300" />
              <h2 className="text-[14px] font-semibold text-ink-950 dark:text-white">Your data</h2>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-500 dark:text-ink-300">
              Your entries are stored on this server and linked to your account. Export a copy at
              any time.
            </p>
            <div className="mt-3 space-y-2">
              <a
                href="/api/export"
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-ink-200 text-[12px] font-semibold text-ink-700 transition hover:bg-ink-50 dark:border-white/10 dark:text-ink-200 dark:hover:bg-white/[0.05]"
              >
                <Download className="h-3.5 w-3.5" /> Export my data
              </a>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-rose-50 text-[12px] font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" /> {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

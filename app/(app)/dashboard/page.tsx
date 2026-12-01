import type { Metadata } from "next";
import Link from "next/link";
import { format, subDays } from "date-fns";
import {
  Activity,
  ArrowRight,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  TrendingUp,
} from "lucide-react";
import { requireProfile } from "@/lib/auth";
import {
  getDailyTotals,
  getEntriesForDate,
  getLoggedDates,
  getWaterTotal,
  getWeightLogs,
  getWorkoutLogs,
} from "@/lib/queries";
import { calculatePlan } from "@/lib/nutrition";
import { clamp, fmtDate, fmtNumber, greeting, isoDaysAgo, todayISO } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { CalorieCard } from "@/components/dashboard/calorie-card";
import { WeightCard } from "@/components/dashboard/weight-card";
import { QuickWater } from "@/components/dashboard/quick-water";
import { TodayMeals } from "@/components/dashboard/today-meals";
import { WeeklyMovement } from "@/components/dashboard/weekly-movement";
import { WeightChart } from "@/components/charts/weight-chart";
import { CalorieChart } from "@/components/charts/calorie-chart";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user, profile } = await requireProfile();
  const today = todayISO();
  const weekStart = isoDaysAgo(6);
  const monthStart = isoDaysAgo(29);

  const todayEntries = getEntriesForDate(user.id, today);
  const consumed = todayEntries.reduce((sum, entry) => sum + entry.calories, 0);
  const protein = todayEntries.reduce((sum, entry) => sum + entry.protein, 0);
  const carbs = todayEntries.reduce((sum, entry) => sum + entry.carbs, 0);
  const fat = todayEntries.reduce((sum, entry) => sum + entry.fat, 0);

  const waterTotal = getWaterTotal(user.id, today);
  const weightLogs = getWeightLogs(user.id, 365);
  const weightAsc = [...weightLogs].reverse();
  const latestWeight = weightLogs[0];
  const currentWeight = latestWeight?.weight_kg ?? profile.current_weight_kg ?? 0;
  const targetWeight = profile.target_weight_kg ?? currentWeight;
  const startWeight = weightAsc[0]?.weight_kg ?? profile.current_weight_kg ?? currentWeight;
  const lost = Math.max(0, startWeight - currentWeight);
  const remaining = Math.max(0, currentWeight - targetWeight);
  const totalToLose = startWeight - targetWeight;
  const weightProgress =
    totalToLose > 0 ? clamp((lost / totalToLose) * 100, 0, 100) : currentWeight <= targetWeight ? 100 : 0;

  const weekLogs = getWorkoutLogs(user.id, weekStart, today);
  const todayLogs = weekLogs.filter((log) => log.date === today);
  const todayMinutes = todayLogs.reduce((sum, log) => sum + log.duration_min, 0);
  const todayBurned = todayLogs.reduce((sum, log) => sum + log.calories_burned, 0);
  const weekMinutes = weekLogs.reduce((sum, log) => sum + log.duration_min, 0);
  const weekBurned = weekLogs.reduce((sum, log) => sum + log.calories_burned, 0);

  const workoutDays = Array.from({ length: 7 }, (_, index) => {
    const date = isoDaysAgo(6 - index);
    const burned = weekLogs
      .filter((log) => log.date === date)
      .reduce((sum, log) => sum + log.calories_burned, 0);
    return { date, burned };
  });

  const dailyTotals = getDailyTotals(user.id, weekStart, today);
  const calorieData = Array.from({ length: 7 }, (_, index) => {
    const date = isoDaysAgo(6 - index);
    const found = dailyTotals.find((row) => row.date === date);
    return {
      date,
      calories: found?.calories ?? 0,
      goal: profile.daily_calorie_goal ?? 1800,
    };
  });

  const weightData = weightAsc
    .filter((log) => log.date >= monthStart)
    .map((log) => ({ date: log.date, weight: log.weight_kg }));

  const plan =
    profile.age && profile.height_cm && profile.current_weight_kg && profile.target_weight_kg
      ? calculatePlan({
          gender: profile.gender ?? "other",
          age: profile.age,
          heightCm: profile.height_cm,
          weightKg: profile.current_weight_kg,
          targetWeightKg: profile.target_weight_kg,
          activityLevel: profile.activity_level ?? "light",
          weeklyGoalKg: profile.weekly_goal_kg ?? 0.5,
          goal: profile.goal,
        })
      : null;

  const proteinGoal = profile.protein_goal ?? plan?.protein ?? 110;
  const carbsGoal = plan?.carbs ?? Math.round(((profile.daily_calorie_goal ?? 1800) * 0.45) / 4);
  const fatGoal = plan?.fat ?? Math.round(((profile.daily_calorie_goal ?? 1800) * 0.27) / 9);

  const loggedDates = new Set(getLoggedDates(user.id, 90));
  let streak = 0;
  let cursor = new Date();
  if (!loggedDates.has(today)) cursor = subDays(cursor, 1);
  while (loggedDates.has(format(cursor, "yyyy-MM-dd"))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  const description =
    lost > 0
      ? `You've lost ${lost.toFixed(1)} kg since your first weigh-in. Steady beats perfect.`
      : remaining > 0
        ? "A few small choices today add up. Here's your snapshot."
        : "Here's your snapshot for today.";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={fmtDate(today, "EEEE, d MMMM")}
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={description}
        actions={
          <>
            <Link href="/food?add=1">
              <Button>
                <Plus className="h-4 w-4" /> Add food
              </Button>
            </Link>
            <Link href="/weight">
              <Button variant="secondary">
                <Scale className="h-4 w-4" /> Log weight
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CalorieCard
            consumed={Math.round(consumed)}
            goal={profile.daily_calorie_goal ?? 1800}
            protein={protein}
            carbs={carbs}
            fat={fat}
            proteinGoal={proteinGoal}
            carbsGoal={carbsGoal}
            fatGoal={fatGoal}
            entriesCount={todayEntries.length}
          />
        </div>
        <WeightCard
          current={currentWeight}
          target={targetWeight}
          start={startWeight}
          lost={lost}
          remaining={remaining}
          progress={weightProgress}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Water today"
          value={(waterTotal / 1000).toFixed(2)}
          unit="L"
          sub={`Goal ${(profile.water_goal_ml / 1000).toFixed(1)} L`}
          icon={<Droplets className="h-4 w-4" />}
          tone="sky"
          href="/water"
        />
        <StatCard
          label="Active today"
          value={todayMinutes}
          unit="min"
          sub={`${todayBurned} kcal burned`}
          icon={<Dumbbell className="h-4 w-4" />}
          tone="violet"
          href="/workouts"
        />
        <StatCard
          label="Logging streak"
          value={streak}
          unit={streak === 1 ? "day" : "days"}
          sub={streak > 0 ? "Consistency is working" : "Log something today"}
          icon={<Flame className="h-4 w-4" />}
          tone="amber"
        />
        <StatCard
          label="Weekly workouts"
          value={`${weekLogs.length}/${profile.weekly_workout_goal}`}
          sub={`${weekMinutes} min · ${weekBurned} kcal`}
          icon={<Activity className="h-4 w-4" />}
          tone="brand"
          href="/workouts"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">
                Weight trend
              </h3>
              <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
                Last 30 days · {weightData.length} weigh-in{weightData.length === 1 ? "" : "s"}
              </p>
            </div>
            <Link
              href="/weight"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              History <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {weightData.length >= 2 ? (
            <div className="mt-3">
              <WeightChart data={weightData} target={targetWeight} height={230} />
            </div>
          ) : (
            <EmptyState
              icon={<TrendingUp className="h-5 w-5" />}
              title="Your trend will appear here"
              description="Log at least two weigh-ins to see how your weight is changing over time."
              action={
                <Link href="/weight">
                  <Button size="sm" variant="soft">
                    <Scale className="h-4 w-4" /> Log a weigh-in
                  </Button>
                </Link>
              }
              className="mt-4"
            />
          )}
        </Card>

        <QuickWater total={waterTotal} goal={profile.water_goal_ml} date={today} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-ink-950 dark:text-white">
                Weekly calories
              </h3>
              <p className="mt-0.5 text-[12px] text-ink-500 dark:text-ink-300">
                Your intake against a {fmtNumber(profile.daily_calorie_goal ?? 1800)} kcal target
              </p>
            </div>
            <Link
              href="/food?tab=weekly"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              Full log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-3">
            <CalorieChart data={calorieData} height={215} />
          </div>
        </Card>

        <WeeklyMovement
          days={workoutDays}
          weeklyCount={weekLogs.length}
          goal={profile.weekly_workout_goal}
          minutes={weekMinutes}
          burned={weekBurned}
          todayLogs={todayLogs}
        />
      </div>

      <TodayMeals entries={todayEntries} />
    </div>
  );
}

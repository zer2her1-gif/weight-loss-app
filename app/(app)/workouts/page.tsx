import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import {
  getStepLogs,
  getStepsForDate,
  getWorkoutLogs,
  getWorkoutPlans,
} from "@/lib/queries";
import { isoDaysAgo, todayISO } from "@/lib/utils";
import { WorkoutsView } from "@/components/workouts/workouts-view";

export const metadata: Metadata = { title: "Workouts" };

export default async function WorkoutsPage() {
  const { user, profile } = await requireProfile();
  const today = todayISO();

  const plans = getWorkoutPlans();
  const weekLogs = getWorkoutLogs(user.id, isoDaysAgo(6), today);
  const historyLogs = getWorkoutLogs(user.id, isoDaysAgo(59), today);
  const stepLogs = getStepLogs(user.id, isoDaysAgo(6), today);
  const todaySteps = getStepsForDate(user.id, today);

  return (
    <WorkoutsView
      plans={plans}
      weekLogs={weekLogs}
      historyLogs={historyLogs}
      weeklyGoal={profile.weekly_workout_goal}
      stepLogs={stepLogs}
      todaySteps={todaySteps}
    />
  );
}

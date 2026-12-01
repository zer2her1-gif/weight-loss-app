import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { getWeightLogs } from "@/lib/queries";
import { WeightTracker } from "@/components/weight/weight-tracker";

export const metadata: Metadata = { title: "Weight" };

export default async function WeightPage() {
  const { user, profile } = await requireProfile();
  const logs = getWeightLogs(user.id, 365);

  return (
    <WeightTracker
      logs={logs}
      heightCm={profile.height_cm}
      targetWeight={profile.target_weight_kg}
      profileWeight={profile.current_weight_kg}
    />
  );
}

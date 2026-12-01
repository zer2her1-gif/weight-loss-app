import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { getWaterDaily, getWaterLogs } from "@/lib/queries";
import { isoDaysAgo, todayISO } from "@/lib/utils";
import { WaterTracker } from "@/components/water/water-tracker";

export const metadata: Metadata = { title: "Water" };

export default async function WaterPage() {
  const { user, profile } = await requireProfile();
  const today = todayISO();
  const logs = getWaterLogs(user.id, today, today);
  const weekDaily = getWaterDaily(user.id, isoDaysAgo(6), today);

  return <WaterTracker logs={logs} weekDaily={weekDaily} goal={profile.water_goal_ml} />;
}

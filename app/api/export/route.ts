import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(user.id);
  const foodEntries = db
    .prepare("SELECT * FROM food_entries WHERE user_id = ? ORDER BY date DESC")
    .all(user.id);
  const waterLogs = db
    .prepare("SELECT * FROM water_logs WHERE user_id = ? ORDER BY date DESC")
    .all(user.id);
  const weightLogs = db
    .prepare("SELECT * FROM weight_logs WHERE user_id = ? ORDER BY date DESC")
    .all(user.id);
  const workoutLogs = db
    .prepare("SELECT * FROM workout_logs WHERE user_id = ? ORDER BY date DESC")
    .all(user.id);
  const savedMeals = db
    .prepare("SELECT * FROM saved_meals WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);

  const payload = {
    exportedAt: new Date().toISOString(),
    user: { name: user.name, email: user.email, joined: user.created_at },
    profile,
    foodEntries,
    waterLogs,
    weightLogs,
    workoutLogs,
    savedMeals,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="vitalis-export-${user.id}.json"`,
    },
  });
}

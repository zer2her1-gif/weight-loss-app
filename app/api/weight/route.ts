import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { weightSchema } from "@/lib/validation";
import { getLatestWeight } from "@/lib/queries";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = weightSchema.parse(await readJSON(request));

    db.prepare(
      `INSERT INTO weight_logs (user_id, date, weight_kg, note)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, date) DO UPDATE SET
         weight_kg = excluded.weight_kg,
         note = COALESCE(excluded.note, weight_logs.note)`
    ).run(auth.user.id, body.date, body.weightKg, body.note || null);

    const latest = getLatestWeight(auth.user.id);
    if (latest) {
      db.prepare("UPDATE profiles SET current_weight_kg = ? WHERE user_id = ?").run(
        latest.weight_kg,
        auth.user.id
      );
    }

    const entry = db
      .prepare("SELECT * FROM weight_logs WHERE user_id = ? AND date = ?")
      .get(auth.user.id, body.date);

    return ok({ entry });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

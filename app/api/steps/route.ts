import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { stepLogSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = stepLogSchema.parse(await readJSON(request));
    db.prepare(
      `INSERT INTO step_logs (user_id, date, steps) VALUES (?, ?, ?)
       ON CONFLICT(user_id, date) DO UPDATE SET steps = excluded.steps`
    ).run(auth.user.id, body.date, body.steps);

    return ok({ steps: body.steps });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

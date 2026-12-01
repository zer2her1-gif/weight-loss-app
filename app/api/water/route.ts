import { db } from "@/lib/db";
import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { waterSchema } from "@/lib/validation";
import { getWaterTotal } from "@/lib/queries";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const body = waterSchema.parse(await readJSON(request));
    db.prepare("INSERT INTO water_logs (user_id, date, amount_ml) VALUES (?, ?, ?)").run(
      auth.user.id,
      body.date,
      body.amountMl
    );

    return ok({ total: getWaterTotal(auth.user.id, body.date) });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const url = new URL(request.url);
    const date = url.searchParams.get("date") ?? "";
    const id = Number(url.searchParams.get("id") ?? 0);
    const all = url.searchParams.get("all") === "1";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Invalid date.", 400);

    if (all) {
      db.prepare("DELETE FROM water_logs WHERE user_id = ? AND date = ?").run(
        auth.user.id,
        date
      );
    } else if (id) {
      const result = db
        .prepare("DELETE FROM water_logs WHERE id = ? AND user_id = ?")
        .run(id, auth.user.id);
      if (result.changes === 0) return fail("Water entry not found.", 404);
    } else {
      const last = db
        .prepare(
          "SELECT id FROM water_logs WHERE user_id = ? AND date = ? ORDER BY id DESC LIMIT 1"
        )
        .get(auth.user.id, date) as { id: number } | undefined;
      if (!last) return fail("There is nothing to undo for today.", 404);
      db.prepare("DELETE FROM water_logs WHERE id = ?").run(last.id);
    }

    return ok({ total: getWaterTotal(auth.user.id, date) });
  } catch (error) {
    return handleError(error);
  }
}

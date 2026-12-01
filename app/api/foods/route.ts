import { requireApiUser, handleError, ok } from "@/lib/api";
import { searchFoods } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const url = new URL(request.url);
    const query = url.searchParams.get("q")?.slice(0, 60) ?? "";
    const foods = searchFoods(query, auth.user.id, 24);
    return ok({ foods });
  } catch (error) {
    return handleError(error);
  }
}

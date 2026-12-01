import { requireApiUser, handleError, fail, ok, readJSON } from "@/lib/api";
import { getProfile } from "@/lib/auth";
import { generateMealPlan } from "@/lib/meal-planner";
import { mealGenerateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const auth = await requireApiUser();
    if (!auth.user) return auth.response;

    const profile = getProfile(auth.user.id);
    if (!profile || !profile.onboarded) {
      return fail("Complete your profile before generating meal plans.", 400);
    }

    const body = mealGenerateSchema.parse(await readJSON(request));
    const meals = generateMealPlan(profile, {
      ingredients: body.ingredients,
      nonce: Date.now(),
    });

    return ok({ meals });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_JSON") {
      return fail("Invalid request.", 400);
    }
    return handleError(error);
  }
}

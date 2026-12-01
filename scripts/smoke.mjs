const BASE = process.env.BASE_URL ?? "http://localhost:3100";
let cookie = "";
let passed = 0;
let failed = 0;

function check(condition, label, extra = "") {
  if (condition) {
    passed++;
    console.log(`PASS  ${label}`);
  } else {
    failed++;
    console.log(`FAIL  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(BASE + "/");
      if (response.ok) return;
    } catch {
      // not ready
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Server did not start");
}

async function req(path, options = {}) {
  const headers = { ...(options.headers ?? {}) };
  if (cookie) headers.cookie = cookie;
  if (options.body && !headers["content-type"]) headers["content-type"] = "application/json";
  const response = await fetch(BASE + path, { ...options, headers, redirect: "manual" });
  const setCookies = response.headers.getSetCookie?.() ?? [];
  for (const raw of setCookies) {
    const match = /vitalis_session=([^;]+)/.exec(raw);
    if (match) cookie = `vitalis_session=${match[1]}`;
  }
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // html
  }
  return { status: response.status, json, text, location: response.headers.get("location") };
}

async function main() {
  await waitForServer();
  console.log("Server ready\n");

  const email = `smoke${Date.now()}@example.com`;
  const password = "TestPass123!";

  // Public pages
  let res = await req("/");
  check(res.status === 200 && res.text.includes("Small changes"), "Landing page renders");
  res = await req("/login");
  check(res.status === 200 && res.text.includes("Welcome back"), "Login page renders");
  res = await req("/register");
  check(res.status === 200 && res.text.includes("Create your account"), "Register page renders");

  // Unauthorized access
  res = await req("/dashboard");
  check(res.status === 307 && res.location === "/login", "Dashboard redirects anonymous users to login");
  res = await req("/api/food-entries", {
    method: "POST",
    body: JSON.stringify({}),
  });
  check(res.status === 401, "API rejects unauthenticated requests");

  // Register
  res = await req("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Smoke Tester", email, password }),
  });
  check(res.status === 200 && res.json?.ok, "Registration succeeds", res.text.slice(0, 160));
  check(Boolean(cookie), "Session cookie is set");

  res = await req("/dashboard");
  check(res.status === 307 && res.location === "/onboarding", "New user is sent to onboarding");

  // Invalid onboarding
  res = await req("/api/onboarding", {
    method: "POST",
    body: JSON.stringify({
      age: 30,
      gender: "female",
      heightCm: 165,
      weightKg: 70,
      targetWeightKg: 80,
      activityLevel: "light",
      weeklyGoalKg: 0.5,
      goal: "lose",
      dietaryRestrictions: [],
      foodPreferences: [],
    }),
  });
  check(res.status === 422, "Invalid target weight is rejected", `${res.status}`);

  // Onboarding
  res = await req("/api/onboarding", {
    method: "POST",
    body: JSON.stringify({
      age: 32,
      gender: "female",
      heightCm: 165,
      weightKg: 82,
      targetWeightKg: 70,
      activityLevel: "moderate",
      weeklyGoalKg: 0.5,
      goal: "lose",
      dietaryRestrictions: ["vegetarian"],
      foodPreferences: ["pakistani", "high-protein"],
    }),
  });
  const plan = res.json?.data?.plan;
  check(res.status === 200 && plan?.calories >= 1200, "Onboarding saves a safe calorie plan", `${res.status}`);
  check(plan?.protein > 0 && plan?.carbs > 0 && plan?.fat > 0, "Macro targets calculated");

  res = await req("/dashboard");
  check(res.status === 200 && res.text.includes("Daily calories"), "Dashboard renders after onboarding");
  check(res.text.includes("Smoke"), "Dashboard greets the user");

  // Food search and logging
  res = await req("/api/foods?q=daal");
  const foods = res.json?.data?.foods ?? [];
  check(res.status === 200 && foods.length > 0, "Food search returns Pakistani foods", `${foods.length}`);

  const daal = foods.find((food) => food.name.includes("Daal"));
  res = await req("/api/food-entries", {
    method: "POST",
    body: JSON.stringify({
      date: new Date().toISOString().slice(0, 10),
      mealType: "lunch",
      foodId: daal.id,
      name: daal.name,
      serving: daal.serving,
      quantity: 1.5,
      calories: daal.calories,
      protein: daal.protein,
      carbs: daal.carbs,
      fat: daal.fat,
    }),
  });
  const daalEntry = res.json?.data?.entry;
  check(res.status === 201 && daalEntry?.calories === Math.round(daal.calories * 1.5 * 10) / 10, "Food entry from library is calculated", `${daalEntry?.calories}`);

  res = await req("/api/food-entries", {
    method: "POST",
    body: JSON.stringify({
      date: new Date().toISOString().slice(0, 10),
      mealType: "breakfast",
      name: "Test custom bowl",
      serving: "1 bowl",
      quantity: 1,
      calories: 250,
      protein: 15,
      carbs: 20,
      fat: 10,
    }),
  });
  const customEntry = res.json?.data?.entry;
  check(res.status === 201 && customEntry?.calories === 250, "Custom food entry is created");

  res = await req(`/api/food-entries/${daalEntry.id}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity: 2, mealType: "dinner" }),
  });
  check(
    res.status === 200 && res.json?.data?.entry?.calories === Math.round(daal.calories * 2 * 10) / 10,
    "Food entry edit recalculates nutrition",
    `${res.json?.data?.entry?.calories}`
  );

  res = await req(`/api/food-entries/${customEntry.id}`, { method: "DELETE" });
  check(res.status === 200 && res.json?.data?.deleted, "Food entry deletion works");

  res = await req("/food");
  check(res.status === 200 && res.text.includes("Food log"), "Food page renders");
  res = await req("/food?tab=weekly");
  check(res.status === 200 && res.text.includes("Weekly history"), "Weekly food history renders");

  // Water
  res = await req("/api/water", {
    method: "POST",
    body: JSON.stringify({ date: new Date().toISOString().slice(0, 10), amountMl: 250 }),
  });
  check(res.status === 200 && res.json?.data?.total === 250, "Water quick-add works");
  res = await req("/api/water", {
    method: "POST",
    body: JSON.stringify({ date: new Date().toISOString().slice(0, 10), amountMl: 500 }),
  });
  check(res.json?.data?.total === 750, "Water totals accumulate");
  res = await req(`/api/water?date=${new Date().toISOString().slice(0, 10)}`, { method: "DELETE" });
  check(res.status === 200 && res.json?.data?.total === 250, "Water undo removes last entry");
  res = await req("/api/water", {
    method: "POST",
    body: JSON.stringify({ date: new Date().toISOString().slice(0, 10), amountMl: 1000 }),
  });
  check(res.json?.data?.total === 1250, "Water custom amount works");
  res = await req("/water");
  check(res.status === 200 && res.text.includes("Water tracker"), "Water page renders");

  // Weight
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  res = await req("/api/weight", {
    method: "POST",
    body: JSON.stringify({ date: weekAgo, weightKg: 82.6, note: "Starting point" }),
  });
  check(res.status === 200, "Weight log saved");
  res = await req("/api/weight", {
    method: "POST",
    body: JSON.stringify({ date: today, weightKg: 81.8, note: "Morning" }),
  });
  check(res.status === 200 && res.json?.data?.entry?.weight_kg === 81.8, "Second weigh-in saved");
  res = await req("/api/weight", {
    method: "POST",
    body: JSON.stringify({ date: today, weightKg: 81.6 }),
  });
  check(res.status === 200 && res.json?.data?.entry?.weight_kg === 81.6, "Same-day weigh-in updates");
  res = await req("/weight");
  check(res.status === 200 && res.text.includes("BMI estimate"), "Weight page renders with BMI");

  // Workouts + steps
  res = await req("/api/workouts", {
    method: "POST",
    body: JSON.stringify({ planId: 1, date: today }),
  });
  check(res.status === 200, "Workout can be marked complete");
  res = await req(`/api/workouts?planId=1&date=${today}`, { method: "DELETE" });
  check(res.status === 200, "Workout completion can be undone");
  res = await req("/api/workouts", {
    method: "POST",
    body: JSON.stringify({ planId: 2, date: today }),
  });
  check(res.status === 200, "Workout re-completed for history");
  res = await req("/api/steps", {
    method: "POST",
    body: JSON.stringify({ date: today, steps: 6500 }),
  });
  check(res.status === 200 && res.json?.data?.steps === 6500, "Step count saved");
  res = await req("/workouts");
  check(res.status === 200 && res.text.includes("Workout library"), "Workouts page renders");

  // Meal planner
  res = await req("/api/meals/generate", {
    method: "POST",
    body: JSON.stringify({ ingredients: ["chicken"] }),
  });
  const suggestions = res.json?.data?.meals ?? [];
  check(res.status === 200 && suggestions.length === 4, "Meal plan generates four meals", `${suggestions.length}`);
  check(
    suggestions.every((meal) => meal.items.length > 0 && meal.calories > 0),
    "Meal suggestions include items and calories"
  );

  const first = suggestions[0];
  res = await req("/api/meals/saved", {
    method: "POST",
    body: JSON.stringify({
      name: first.name,
      description: first.description,
      mealType: first.mealType,
      items: first.items,
    }),
  });
  const savedId = res.json?.data?.id;
  check(res.status === 201 && savedId, "Meal can be saved");

  res = await req("/api/meals/add", {
    method: "POST",
    body: JSON.stringify({ date: today, mealType: first.mealType, items: first.items }),
  });
  check(res.status === 201 && res.json?.data?.added === first.items.length, "Saved meal adds items to food log");

  res = await req(`/api/meals/saved/${savedId}`, { method: "DELETE" });
  check(res.status === 200, "Saved meal can be deleted");
  res = await req("/meals");
  check(res.status === 200 && res.text.includes("Meals that fit your day"), "Meal planner page renders");

  // Profile
  res = await req("/api/profile", {
    method: "PATCH",
    body: JSON.stringify({
      name: "Smoke Tester Updated",
      age: 33,
      gender: "female",
      heightCm: 165,
      weightKg: 81.6,
      targetWeightKg: 69.5,
      activityLevel: "active",
      weeklyGoalKg: 0.75,
      goal: "lose",
      weeklyWorkoutGoal: 4,
      dietaryRestrictions: ["vegetarian"],
      foodPreferences: ["pakistani", "quick"],
    }),
  });
  check(res.status === 200 && res.json?.data?.plan?.calories >= 1200, "Profile update recalculates plan");

  res = await req("/profile");
  check(res.status === 200 && res.text.includes("Smoke Tester Updated"), "Profile page renders updated name");

  // Password
  res = await req("/api/account/password", {
    method: "POST",
    body: JSON.stringify({ currentPassword: "wrong", newPassword: "NewPass123!" }),
  });
  check(res.status === 400, "Wrong current password is rejected");
  res = await req("/api/account/password", {
    method: "POST",
    body: JSON.stringify({ currentPassword: password, newPassword: "NewPass123!" }),
  });
  check(res.status === 200, "Password change succeeds");

  // Export
  res = await req("/api/export");
  const exportData = res.json;
  check(
    res.status === 200 &&
      exportData?.foodEntries?.length > 0 &&
      exportData?.weightLogs?.length >= 2 &&
      exportData?.waterLogs?.length > 0,
    "Data export includes persisted records"
  );

  // Logout, login, persistence
  res = await req("/api/auth/logout", { method: "POST" });
  check(res.status === 200, "Logout succeeds");
  res = await req("/dashboard");
  check(res.status === 307 && res.location === "/login", "Dashboard protected after logout");

  res = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  check(res.status === 401, "Old password no longer works");
  res = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "NewPass123!" }),
  });
  check(res.status === 200 && res.json?.data?.onboarded === true, "Login with new password succeeds");

  res = await req("/api/export");
  check(res.json?.foodEntries?.length > 0, "Food data persists after re-login");

  for (const path of ["/dashboard", "/food", "/meals", "/weight", "/workouts", "/water", "/profile"]) {
    res = await req(path);
    check(res.status === 200, `Page ${path} loads successfully`);
  }

  // User isolation
  const secondEmail = `second${Date.now()}@example.com`;
  const firstCookie = cookie;
  cookie = "";
  res = await req("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "Second User", email: secondEmail, password }),
  });
  check(res.status === 200, "Second account can register");
  res = await req("/api/export");
  check(
    res.status === 200 && (res.json?.foodEntries?.length ?? 0) === 0,
    "Second user cannot see another user's food data"
  );
  cookie = firstCookie;

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exitCode = 1;
});

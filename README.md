# Vitalis

A premium, mobile-friendly weight-loss companion: calorie and macro tracking, a
Pakistani-food meal planner, weight and BMI trends, beginner home workouts,
hydration tracking, and a personalised plan that stays within safe limits.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**,
**Tailwind CSS**, **better-sqlite3**, and **Recharts**.

## Features

- **Personalised dashboard** — daily calories, macros, weight goal, hydration,
  streak, weekly workouts, and 7-day charts.
- **Food log** — search a library of ~60 foods (including Pakistani staples),
  add custom entries, edit quantities, delete with confirmation, and review a
  weekly history.
- **Meal planner** — balanced breakfast, lunch, dinner, and snack suggestions
  scaled to your target, filtered by dietary restrictions and ingredients.
  Save meals or add a whole meal to your log in one tap.
- **Weight & progress** — weigh-ins with notes, trend chart, BMI estimate,
  weekly/monthly change, and a goal projection with honest caveats.
- **Workouts** — no-equipment beginner and intermediate sessions, completion
  tracking, weekly goal ring, activity history, and a daily step counter.
- **Water tracker** — quick-add buttons, custom amounts, per-entry undo, reset,
  and a 7-day history.
- **Profile & goals** — edit body metrics, goal pace, activity, food
  preferences, and weekly workout goal with a live plan preview. Change
  password, export all data, or sign out.
- **Polish** — light/dark themes, responsive layout with mobile navigation,
  loading skeletons, empty/error states, toasts, confirm dialogs, and
  accessible controls.

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The SQLite database is created and seeded
automatically on first run at `data/vitalis.db` (git-ignored).

Create an account, complete the four-step onboarding, and the dashboard is
ready.

### Production

```bash
npm run build
npm start
```

### Smoke test

The end-to-end test exercises auth, onboarding, every tracker API, persistence,
and per-user data isolation. Start the app on port 3100, then:

```bash
npm run dev -- --port 3100   # or: $env:PORT=3100; npm start
npm run test:smoke
```

`BASE_URL` can override the default `http://localhost:3100`.

## Project structure

```
app/
  (app)/            authenticated shell + dashboard, food, meals, weight,
                    workouts, water, profile pages
  (auth)/           login and register
  api/              route handlers for every mutation and export
  onboarding/       first-run wizard
components/
  charts/           weight, calorie, and water charts
  dashboard/        dashboard cards
  food/ meals/ ...  feature clients
  ui/               design-system primitives
lib/
  db.ts             schema, migrations, dedupe, and seed guards
  auth.ts           registration, login, sessions
  nutrition.ts      BMR/TDEE, safe calorie targets, BMI, projections
  meal-planner.ts   preference-aware meal generation
  queries.ts        typed read helpers
  validation.ts     zod request contracts
scripts/smoke.mjs   end-to-end smoke test
```

## Data, privacy, and safety

- All records live in a local SQLite database and are scoped to the signed-in
  user. Every API route checks the session and filters by `user_id`.
- Passwords are hashed with bcrypt. Session tokens are random, stored only as
  SHA-256 hashes, and sent in an `httpOnly`, `SameSite=Lax` cookie.
- Users can download a JSON export of their data from the profile page.
- Calorie targets use Mifflin-St Jeor with activity multipliers and enforce
  safe floors (1500 kcal male, 1200 kcal female, 1350 kcal other), a maximum
  1000 kcal deficit, and warnings for underweight targets, aggressive pace, or
  age under 18.
- All nutrition, burn, BMI, and timeline figures are **estimates**. Vitalis is
  an educational tracking tool, not medical advice. It recommends consulting a
  qualified professional and is not intended for pregnancy, eating-disorder
  care, or medical nutrition therapy.

## Notes

- SQLite and the in-process rate limiter assume a single Node server. For
  multi-instance deployment, move sessions and rate limits to a shared store.
- Email addresses cannot be changed from the UI in this version.

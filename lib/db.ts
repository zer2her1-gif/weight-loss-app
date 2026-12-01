import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SEED_FOODS, SEED_WORKOUTS } from "./seed-data";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const globalForDb = globalThis as unknown as { vitalisDb?: Database.Database };

function createDb(): Database.Database {
  const database = new Database(path.join(dataDir, "vitalis.db"));
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.pragma("busy_timeout = 5000");
  migrate(database);
  seed(database);
  return database;
}

function migrate(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      age INTEGER,
      gender TEXT,
      height_cm REAL,
      current_weight_kg REAL,
      target_weight_kg REAL,
      activity_level TEXT,
      weekly_goal_kg REAL,
      goal TEXT NOT NULL DEFAULT 'lose',
      daily_calorie_goal INTEGER,
      protein_goal INTEGER,
      water_goal_ml INTEGER NOT NULL DEFAULT 2500,
      weekly_workout_goal INTEGER NOT NULL DEFAULT 5,
      dietary_restrictions TEXT NOT NULL DEFAULT '[]',
      food_preferences TEXT NOT NULL DEFAULT '[]',
      onboarded INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      serving TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL DEFAULT 0,
      carbs REAL NOT NULL DEFAULT 0,
      fat REAL NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'General',
      cuisine TEXT NOT NULL DEFAULT 'Pakistani',
      tags TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS food_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      meal_type TEXT NOT NULL,
      food_id INTEGER,
      name TEXT NOT NULL,
      serving TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 1,
      calories REAL NOT NULL,
      protein REAL NOT NULL DEFAULT 0,
      carbs REAL NOT NULL DEFAULT 0,
      fat REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS water_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      amount_ml INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS weight_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      weight_kg REAL NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS workout_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      level TEXT NOT NULL,
      duration_min INTEGER NOT NULL,
      calories INTEGER NOT NULL,
      category TEXT NOT NULL,
      focus TEXT NOT NULL,
      exercises TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS workout_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id INTEGER NOT NULL REFERENCES workout_plans(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      duration_min INTEGER NOT NULL,
      calories_burned INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, plan_id, date)
    );

    CREATE TABLE IF NOT EXISTS step_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      steps INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS saved_meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      meal_type TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL DEFAULT 0,
      carbs REAL NOT NULL DEFAULT 0,
      fat REAL NOT NULL DEFAULT 0,
      items TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_food_entries_user_date ON food_entries(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_water_user_date ON water_logs(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_weight_user_date ON weight_logs(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_workout_logs_user_date ON workout_logs(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
    CREATE INDEX IF NOT EXISTS idx_saved_meals_user ON saved_meals(user_id);
    CREATE INDEX IF NOT EXISTS idx_step_logs_user_date ON step_logs(user_id, date);
  `);

  dedupeFoods(database);

  database.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_foods_unique
      ON foods(name, serving, IFNULL(user_id, 0));
  `);
}

// Older builds could seed the shared food library from parallel workers.
// Keep the first copy, repoint any logged entries, then enforce uniqueness.
function dedupeFoods(database: Database.Database) {
  const duplicates = database
    .prepare(
      `SELECT name, serving, MIN(id) AS keep_id, GROUP_CONCAT(id) AS ids
       FROM foods
       WHERE user_id IS NULL
       GROUP BY name, serving
       HAVING COUNT(*) > 1`
    )
    .all() as { name: string; serving: string; keep_id: number; ids: string }[];

  if (duplicates.length === 0) return;

  const remap = database.prepare("UPDATE food_entries SET food_id = ? WHERE food_id = ?");
  const remove = database.prepare("DELETE FROM foods WHERE id = ?");

  database.transaction(() => {
    for (const row of duplicates) {
      const ids = row.ids.split(",").map(Number);
      for (const id of ids) {
        if (id === row.keep_id) continue;
        remap.run(row.keep_id, id);
        remove.run(id);
      }
    }
  })();
}

function seed(database: Database.Database) {
  const foodCount = database
    .prepare("SELECT COUNT(*) AS n FROM foods WHERE user_id IS NULL")
    .get() as { n: number };

  const insertFood = database.prepare(`
    INSERT OR IGNORE INTO foods (user_id, name, serving, calories, protein, carbs, fat, category, cuisine, tags)
    VALUES (NULL, @name, @serving, @calories, @protein, @carbs, @fat, @category, @cuisine, @tags)
  `);

  const insertWorkout = database.prepare(`
    INSERT INTO workout_plans (title, description, level, duration_min, calories, category, focus, exercises)
    VALUES (@title, @description, @level, @duration_min, @calories, @category, @focus, @exercises)
  `);

  database.transaction(() => {
    if (foodCount.n === 0) {
      for (const food of SEED_FOODS) {
        insertFood.run({ ...food, tags: JSON.stringify(food.tags) });
      }
    }

    const workoutCount = database
      .prepare("SELECT COUNT(*) AS n FROM workout_plans")
      .get() as { n: number };

    if (workoutCount.n === 0) {
      for (const workout of SEED_WORKOUTS) {
        insertWorkout.run({
          ...workout,
          exercises: JSON.stringify(workout.exercises),
        });
      }
    }
  })();
}

export const db = globalForDb.vitalisDb ?? createDb();
if (process.env.NODE_ENV !== "production") globalForDb.vitalisDb = db;

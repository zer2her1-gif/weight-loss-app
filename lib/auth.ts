import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import type { Profile, User } from "./types";
import { parseJSON } from "./utils";

const COOKIE_NAME = "vitalis_session";
const SESSION_DAYS = 30;

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number): Promise<void> {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000);

  db.prepare(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)"
  ).run(userId, hashToken(token), expires.toISOString());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  }
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.created_at, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(hashToken(token)) as (User & { expires_at: string }) | undefined;

  if (!row) return null;

  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    return null;
  }

  return { id: row.id, email: row.email, name: row.name, created_at: row.created_at };
}

export function getProfile(userId: number): Profile | null {
  const row = db
    .prepare("SELECT * FROM profiles WHERE user_id = ?")
    .get(userId) as (Omit<Profile, "dietary_restrictions" | "food_preferences"> & {
    dietary_restrictions: string;
    food_preferences: string;
  }) | undefined;

  if (!row) return null;

  return {
    ...row,
    dietary_restrictions: parseJSON<string[]>(row.dietary_restrictions, []),
    food_preferences: parseJSON<string[]>(row.food_preferences, []),
  };
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireProfile(): Promise<{ user: User; profile: Profile }> {
  const user = await requireUser();
  const profile = getProfile(user.id);
  if (!profile || !profile.onboarded) redirect("/onboarding");
  return { user, profile };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 11);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function sanitizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").slice(0, 80);
}

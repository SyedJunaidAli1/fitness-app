import {
  activityListResponseSchema,
  activityPostSchema,
  activityResponseSchema,
  dateKeySchema,
} from "@fitness/shared";
import { z } from "zod";
import { getDb } from "@/src/db/client";
import { dailyActivities } from "@/src/db/schema";
import { activitiesByDate, fetchUser, summarizeUser } from "@/src/lib/data";
import { dbNotConfigured, json, preflight, validationError } from "@/src/lib/http";

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const guestId = z.string().uuid().safeParse(url.searchParams.get("guestId") ?? "");
  const todayParam = url.searchParams.get("today");
  const today = todayParam
    ? dateKeySchema.safeParse(todayParam)
    : null;
  if (!guestId.success || (todayParam && !(today && today.success))) {
    return validationError("guestId (uuid) and optional today (yyyy-mm-dd) are required");
  }

  const db = getDb();
  if (!db) return dbNotConfigured();

  const user = await fetchUser(db, guestId.data);
  if (!user) return json({ error: "Guest not found" }, 404);

  const todayKey = today && today.success ? today.data : new Date().toISOString().slice(0, 10);
  const byDate = await activitiesByDate(db, user.id);
  const summary = summarizeUser(user, byDate, todayKey);
  return json(
    activityListResponseSchema.parse({
      completions: summary.completions,
      completedDays: summary.completedDays,
      streaks: summary.streaks,
    }),
  );
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = activityPostSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { guestId, date, exerciseId, completed } = parsed.data;
  const user = await fetchUser(db, guestId);
  if (!user) return json({ error: "Guest not found" }, 404);

  const now = new Date();
  await db
    .insert(dailyActivities)
    .values({ userId: guestId, date, exerciseId, completed, updatedAt: now })
    .onConflictDoUpdate({
      target: [dailyActivities.userId, dailyActivities.date, dailyActivities.exerciseId],
      set: { completed, updatedAt: now },
    });

  const byDate = await activitiesByDate(db, user.id);
  const summary = summarizeUser(user, byDate, date);
  return json(
    activityResponseSchema.parse({
      guestId,
      date,
      exerciseId,
      completed,
      streaks: summary.streaks,
    }),
  );
}

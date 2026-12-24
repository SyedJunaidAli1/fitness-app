import {
  EXERCISE_IDS,
  plannedExerciseIds,
  type ExerciseId,
  type StreaksResponse,
} from "@fitness/shared";
import { eq } from "drizzle-orm";
import type { getDb } from "@/src/db/client";
import { dailyActivities, users, type User } from "@/src/db/schema";
import { completedDaysFromActivities, computeStreaks } from "./streaks";

type Db = NonNullable<ReturnType<typeof getDb>>;

export async function fetchUser(db: Db, id: string): Promise<User | null> {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

export async function activitiesByDate(
  db: Db,
  userId: string,
): Promise<Map<string, string[]>> {
  const rows = await db
    .select({ date: dailyActivities.date, exerciseId: dailyActivities.exerciseId })
    .from(dailyActivities)
    .where(eq(dailyActivities.userId, userId));
  return groupByDate(rows);
}

function groupByDate(
  rows: { date: string; exerciseId: string }[],
): Map<string, string[]> {
  const byDate = new Map<string, string[]>();
  for (const row of rows) {
    const list = byDate.get(row.date) ?? [];
    list.push(row.exerciseId);
    byDate.set(row.date, list);
  }
  return byDate;
}

export interface UserSummary {
  completions: Record<string, ExerciseId[]>;
  completedDays: string[];
  streaks: StreaksResponse;
}

export function summarizeUser(
  user: User,
  byDate: Map<string, string[]>,
  today: string,
): UserSummary {
  const validIds = new Set<string>(EXERCISE_IDS);
  const completions: Record<string, ExerciseId[]> = {};
  for (const [date, ids] of byDate) {
    completions[date] = ids.filter((id): id is ExerciseId => validIds.has(id));
  }
  const planned =
    user.level != null && user.minutes != null
      ? plannedExerciseIds(user.level, user.minutes)
      : null;
  const completedDays = completedDaysFromActivities(byDate, planned);
  return {
    completions,
    completedDays,
    streaks: computeStreaks(completedDays, today),
  };
}

export async function summarizeAllUsers(
  db: Db,
  today: string,
): Promise<
  { username: string; currentStreak: number; totalDays: number; longestStreak: number }[]
> {
  const allUsers = await db.select().from(users);
  const allActivities = await db
    .select({
      userId: dailyActivities.userId,
      date: dailyActivities.date,
      exerciseId: dailyActivities.exerciseId,
    })
    .from(dailyActivities)
    .where(eq(dailyActivities.completed, true));

  const byUser = new Map<string, Map<string, string[]>>();
  for (const row of allActivities) {
    const byDate = byUser.get(row.userId) ?? new Map<string, string[]>();
    const list = byDate.get(row.date) ?? [];
    list.push(row.exerciseId);
    byDate.set(row.date, list);
    byUser.set(row.userId, byDate);
  }

  return allUsers
    .map((user) => {
      const summary = summarizeUser(
        user,
        byUser.get(user.id) ?? new Map<string, string[]>(),
        today,
      );
      return {
        username: user.username,
        currentStreak: summary.streaks.current,
        totalDays: summary.streaks.totalDays,
        longestStreak: summary.streaks.longest,
      };
    })
    .sort((a, b) => b.currentStreak - a.currentStreak || b.totalDays - a.totalDays)
    .slice(0, 50);
}

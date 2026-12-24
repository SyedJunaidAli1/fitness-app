import {
  EXERCISE_IDS,
  plannedExerciseIds,
  type ExerciseId,
  type StreaksResponse,
} from "@fitness/shared";
import { and, eq, or } from "drizzle-orm";
import type { getDb } from "@/src/db/client";
import {
  challenges,
  dailyActivities,
  friendships,
  users,
  type User,
} from "@/src/db/schema";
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
  onlyUserIds?: Set<string> | null,
): Promise<
  { username: string; currentStreak: number; totalDays: number; longestStreak: number }[]
> {
  const allUsers = (await db.select().from(users)).filter(
    (u) => !onlyUserIds || onlyUserIds.has(u.id),
  );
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

async function usernameMap(db: Db, ids: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const rows = await db
    .select({ id: users.id, username: users.username })
    .from(users);
  const map = new Map<string, string>();
  for (const row of rows) {
    if (unique.includes(row.id)) map.set(row.id, row.username);
  }
  return map;
}

export async function fetchUserByUsername(
  db: Db,
  username: string,
): Promise<User | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  return user ?? null;
}

export async function acceptedFriendIds(
  db: Db,
  guestId: string,
): Promise<Set<string>> {
  const rows = await db
    .select({
      requesterId: friendships.requesterId,
      addresseeId: friendships.addresseeId,
    })
    .from(friendships)
    .where(
      and(
        eq(friendships.status, "accepted"),
        or(eq(friendships.requesterId, guestId), eq(friendships.addresseeId, guestId)),
      ),
    );
  const ids = new Set<string>([guestId]);
  for (const row of rows) {
    ids.add(row.requesterId);
    ids.add(row.addresseeId);
  }
  return ids;
}

export async function listFriends(db: Db, guestId: string) {
  const rows = await db
    .select()
    .from(friendships)
    .where(
      or(eq(friendships.requesterId, guestId), eq(friendships.addresseeId, guestId)),
    );
  const names = await usernameMap(
    db,
    rows.flatMap((r) => [r.requesterId, r.addresseeId]),
  );
  const friends: string[] = [];
  const incoming: { id: string; username: string }[] = [];
  const outgoing: string[] = [];
  for (const row of rows) {
    if (row.status === "accepted") {
      const other = row.requesterId === guestId ? row.addresseeId : row.requesterId;
      const name = names.get(other);
      if (name) friends.push(name);
    } else if (row.status === "pending" && row.addresseeId === guestId) {
      const name = names.get(row.requesterId);
      if (name) incoming.push({ id: row.id, username: name });
    } else if (row.status === "pending" && row.requesterId === guestId) {
      const name = names.get(row.addresseeId);
      if (name) outgoing.push(name);
    }
  }
  return { friends: friends.sort(), incoming, outgoing: outgoing.sort() };
}

export async function listChallenges(db: Db, guestId: string) {
  const rows = await db
    .select()
    .from(challenges)
    .where(or(eq(challenges.challengerId, guestId), eq(challenges.opponentId, guestId)))
    .orderBy(challenges.createdAt);
  const names = await usernameMap(
    db,
    rows.flatMap((r) => [r.challengerId, r.opponentId]),
  );
  const usersById = new Map<string, User>();
  for (const row of rows) {
    for (const id of [row.challengerId, row.opponentId]) {
      if (!usersById.has(id)) {
        const user = await fetchUser(db, id);
        if (user) usersById.set(id, user);
      }
    }
  }

  const result = [];
  for (const row of rows) {
    const countDays = async (userId: string) => {
      const user = usersById.get(userId);
      if (!user) return 0;
      const byDate = await activitiesByDate(db, userId);
      const planned =
        user.level != null && user.minutes != null
          ? plannedExerciseIds(user.level, user.minutes)
          : null;
      return completedDaysFromActivities(byDate, planned).filter(
        (d) => d >= row.startDate,
      ).length;
    };
    result.push({
      id: row.id,
      title: row.title,
      targetDays: row.targetDays,
      startDate: row.startDate,
      status: (row.status === "active" || row.status === "declined"
        ? row.status
        : "pending") as "pending" | "active" | "declined",
      challenger: names.get(row.challengerId) ?? "unknown",
      opponent: names.get(row.opponentId) ?? "unknown",
      challengerDays: await countDays(row.challengerId),
      opponentDays: await countDays(row.opponentId),
    });
  }
  return result;
}

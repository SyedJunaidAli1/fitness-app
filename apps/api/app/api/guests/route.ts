import { guestCreateSchema, guestResponseSchema } from "@fitness/shared";
import { getDb } from "@/src/db/client";
import { users } from "@/src/db/schema";
import { dbNotConfigured, json, preflight, validationError } from "@/src/lib/http";

export async function OPTIONS() {
  return preflight();
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = guestCreateSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { id, username, level, minutes, goal } = parsed.data;
  const now = new Date();

  try {
    let user;
    if (id) {
      const updates: Partial<typeof users.$inferInsert> = {
        username,
        updatedAt: now,
      };
      if (level != null) updates.level = level;
      if (minutes != null) updates.minutes = minutes;
      if (goal != null) updates.goal = goal;
      [user] = await db
        .insert(users)
        .values({ id, username, level: level ?? null, minutes: minutes ?? null, goal: goal ?? null, updatedAt: now })
        .onConflictDoUpdate({ target: users.id, set: updates })
        .returning();
    } else {
      [user] = await db
        .insert(users)
        .values({ username, level: level ?? null, minutes: minutes ?? null, goal: goal ?? null, updatedAt: now })
        .returning();
    }
    return json(
      guestResponseSchema.parse({
        id: user.id,
        username: user.username,
        createdAt: user.createdAt.toISOString(),
      }),
      201,
    );
  } catch {
    return json({ error: "Username is already taken" }, 409);
  }
}

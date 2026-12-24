import {
  challengeCreateSchema,
  challengeRespondSchema,
  challengesResponseSchema,
} from "@fitness/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/src/db/client";
import { challenges } from "@/src/db/schema";
import { fetchUser, fetchUserByUsername, listChallenges } from "@/src/lib/data";
import { dbNotConfigured, json, preflight, validationError } from "@/src/lib/http";

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const guestId = z.string().uuid().safeParse(url.searchParams.get("guestId") ?? "");
  if (!guestId.success) return validationError("guestId (uuid) is required");

  const db = getDb();
  if (!db) return dbNotConfigured();

  const user = await fetchUser(db, guestId.data);
  if (!user) return json({ error: "Guest not found" }, 404);

  return json(
    challengesResponseSchema.parse({
      challenges: await listChallenges(db, guestId.data),
    }),
  );
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = challengeCreateSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { guestId, opponentUsername, title, targetDays, startDate } = parsed.data;
  const me = await fetchUser(db, guestId);
  if (!me) return json({ error: "Guest not found" }, 404);
  const opponent = await fetchUserByUsername(db, opponentUsername);
  if (!opponent) return json({ error: "User not found" }, 404);
  if (opponent.id === guestId) return json({ error: "You cannot challenge yourself" }, 400);

  await db.insert(challenges).values({
    challengerId: guestId,
    opponentId: opponent.id,
    title: title ?? `${targetDays}-day consistency duel`,
    targetDays,
    startDate,
    status: "pending",
  });

  return json(
    challengesResponseSchema.parse({
      challenges: await listChallenges(db, guestId),
    }),
    201,
  );
}

export async function PUT(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = challengeRespondSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { guestId, challengeId, accept, startDate } = parsed.data;
  const [updated] = await db
    .update(challenges)
    .set({
      status: accept ? "active" : "declined",
      ...(accept && startDate ? { startDate } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(challenges.id, challengeId), eq(challenges.opponentId, guestId)))
    .returning();
  if (!updated) return json({ error: "Challenge not found" }, 404);

  return json(
    challengesResponseSchema.parse({
      challenges: await listChallenges(db, guestId),
    }),
  );
}

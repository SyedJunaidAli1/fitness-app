import {
  friendRequestSchema,
  friendRespondSchema,
  friendsResponseSchema,
} from "@fitness/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/src/db/client";
import { friendships } from "@/src/db/schema";
import { fetchUser, fetchUserByUsername, listFriends } from "@/src/lib/data";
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

  return json(friendsResponseSchema.parse(await listFriends(db, guestId.data)));
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = friendRequestSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { guestId, username } = parsed.data;
  const me = await fetchUser(db, guestId);
  if (!me) return json({ error: "Guest not found" }, 404);
  const target = await fetchUserByUsername(db, username);
  if (!target) return json({ error: "User not found" }, 404);
  if (target.id === guestId) return json({ error: "You cannot add yourself" }, 400);

  try {
    await db.insert(friendships).values({
      requesterId: guestId,
      addresseeId: target.id,
      status: "pending",
    });
  } catch {
    return json({ error: "Request already exists" }, 409);
  }
  return json(friendsResponseSchema.parse(await listFriends(db, guestId)), 201);
}

export async function PUT(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = friendRespondSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.flatten());

  const db = getDb();
  if (!db) return dbNotConfigured();

  const { guestId, requestId, accept } = parsed.data;
  const [updated] = await db
    .update(friendships)
    .set({ status: accept ? "accepted" : "declined", updatedAt: new Date() })
    .where(and(eq(friendships.id, requestId), eq(friendships.addresseeId, guestId)))
    .returning();
  if (!updated) return json({ error: "Request not found" }, 404);

  return json(friendsResponseSchema.parse(await listFriends(db, guestId)));
}

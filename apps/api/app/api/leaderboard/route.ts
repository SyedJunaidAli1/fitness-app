import { dateKeySchema, leaderboardResponseSchema } from "@fitness/shared";
import { getDb } from "@/src/db/client";
import { acceptedFriendIds, summarizeAllUsers } from "@/src/lib/data";
import { dbNotConfigured, json, preflight, validationError } from "@/src/lib/http";

export async function OPTIONS() {
  return preflight();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const todayParam = url.searchParams.get("today");
  if (todayParam && !dateKeySchema.safeParse(todayParam).success) {
    return validationError("today must be yyyy-mm-dd");
  }
  const today = todayParam ?? new Date().toISOString().slice(0, 10);

  const db = getDb();
  if (!db) return dbNotConfigured();

  // With a guestId, rank only that guest + accepted friends when they have
  // any; otherwise fall back to all guests so the board is never empty.
  const guestIdParam = url.searchParams.get("guestId") ?? "";
  let onlyIds: Set<string> | null = null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(guestIdParam)) {
    const ids = await acceptedFriendIds(db, guestIdParam);
    if (ids.size > 1) onlyIds = ids;
  }
  const entries = await summarizeAllUsers(db, today, onlyIds);
  return json(leaderboardResponseSchema.parse({ entries }));
}

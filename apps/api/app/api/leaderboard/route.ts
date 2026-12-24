import { dateKeySchema, leaderboardResponseSchema } from "@fitness/shared";
import { getDb } from "@/src/db/client";
import { summarizeAllUsers } from "@/src/lib/data";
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

  const entries = await summarizeAllUsers(db, today);
  return json(leaderboardResponseSchema.parse({ entries }));
}

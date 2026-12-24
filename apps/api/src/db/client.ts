import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getEnv } from "@/src/lib/env";
import * as schema from "./schema";

let cachedDb: NeonHttpDatabase<typeof schema> | null = null;

/**
 * Lazily creates the Neon/Drizzle client. Returns null when DATABASE_URL
 * is not configured yet (initial architecture setup), so the app can run
 * without a live database.
 */
export function getDb(): NeonHttpDatabase<typeof schema> | null {
  const { DATABASE_URL } = getEnv();
  if (!DATABASE_URL) return null;
  if (!cachedDb) {
    cachedDb = drizzle(neon(DATABASE_URL), { schema });
  }
  return cachedDb;
}

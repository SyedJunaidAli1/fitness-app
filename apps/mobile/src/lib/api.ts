import type { LeaderboardEntry } from "@fitness/shared";

interface EnvLike {
  process?: { env?: Record<string, string | undefined> };
  crypto?: { randomUUID?: () => string };
}

const env = (globalThis as unknown as EnvLike).process?.env;
export const API_BASE: string = env?.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

/** Guest UUIDs are identifiers generated on-device, not credentials. */
export function createUuid(): string {
  const crypto = (globalThis as unknown as EnvLike).crypto;
  if (crypto?.randomUUID) return crypto.randomUUID();
  const hex = (n: number) =>
    Array.from({ length: n }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join("");
  return `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;
}

async function postJson(path: string, body: unknown): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function createGuest(payload: {
  id: string;
  username: string;
  level: number;
  minutes: number;
  goal: string;
}): Promise<boolean> {
  return postJson("/api/guests", payload);
}

export function syncActivity(
  guestId: string,
  date: string,
  exerciseId: string,
  completed: boolean,
): Promise<boolean> {
  return postJson("/api/activity", { guestId, date, exerciseId, completed });
}

export async function fetchLeaderboard(
  today: string,
): Promise<LeaderboardEntry[] | null> {
  try {
    const res = await fetch(`${API_BASE}/api/leaderboard?today=${today}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { entries?: LeaderboardEntry[] };
    return Array.isArray(data.entries) ? data.entries : null;
  } catch {
    return null;
  }
}

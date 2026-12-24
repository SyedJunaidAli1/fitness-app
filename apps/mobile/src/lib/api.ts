import type {
  ActivityListResponse,
  ChallengeEntry,
  FriendsResponse,
  LeaderboardEntry,
} from "@fitness/shared";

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

async function requestJson<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, init);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function jsonInit(body: unknown): RequestInit {
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function fetchLeaderboard(
  today: string,
  guestId?: string | null,
): Promise<LeaderboardEntry[] | null> {
  const guest = guestId ? `&guestId=${guestId}` : "";
  return requestJson<{ entries?: LeaderboardEntry[] }>(
    `/api/leaderboard?today=${today}${guest}`,
  ).then((data) => (Array.isArray(data?.entries) ? data.entries : null));
}

export function fetchActivity(
  guestId: string,
  today: string,
): Promise<ActivityListResponse | null> {
  return requestJson<ActivityListResponse>(
    `/api/activity?guestId=${guestId}&today=${today}`,
  );
}

export function fetchFriends(guestId: string): Promise<FriendsResponse | null> {
  return requestJson<FriendsResponse>(`/api/friends?guestId=${guestId}`);
}

export function sendFriendRequest(
  guestId: string,
  username: string,
): Promise<FriendsResponse | null> {
  return requestJson<FriendsResponse>("/api/friends", {
    method: "POST",
    ...jsonInit({ guestId, username }),
  });
}

export function respondFriendRequest(
  guestId: string,
  requestId: string,
  accept: boolean,
): Promise<FriendsResponse | null> {
  return requestJson<FriendsResponse>("/api/friends", {
    method: "PUT",
    ...jsonInit({ guestId, requestId, accept }),
  });
}

export function fetchChallenges(
  guestId: string,
): Promise<ChallengeEntry[] | null> {
  return requestJson<{ challenges?: ChallengeEntry[] }>(
    `/api/challenges?guestId=${guestId}`,
  ).then((data) => (Array.isArray(data?.challenges) ? data.challenges : null));
}

export function createChallenge(payload: {
  guestId: string;
  opponentUsername: string;
  targetDays: 3 | 7 | 14;
  startDate: string;
}): Promise<ChallengeEntry[] | null> {
  return requestJson<{ challenges?: ChallengeEntry[] }>("/api/challenges", {
    method: "POST",
    ...jsonInit(payload),
  }).then((data) => (Array.isArray(data?.challenges) ? data.challenges : null));
}

export function respondChallenge(payload: {
  guestId: string;
  challengeId: string;
  accept: boolean;
  startDate?: string;
}): Promise<ChallengeEntry[] | null> {
  return requestJson<{ challenges?: ChallengeEntry[] }>("/api/challenges", {
    method: "PUT",
    ...jsonInit(payload),
  }).then((data) => (Array.isArray(data?.challenges) ? data.challenges : null));
}

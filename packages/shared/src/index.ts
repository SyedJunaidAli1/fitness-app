import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("fitness-api"),
  db: z.enum(["not-configured", "configured"]),
  timestamp: z.string().datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

// --- Guest identity + activity sync (server is source of truth) ---

export const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "expected yyyy-mm-dd")
  .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "invalid date");

export const EXERCISE_IDS = [
  "push-up",
  "squat",
  "glute-bridge",
  "bird-dog",
  "plank",
  "lunges",
  "mountain-climbers",
  "burpees",
] as const;

export type ExerciseId = (typeof EXERCISE_IDS)[number];

/** Levels mirror the mobile exercise catalogue (order matters for plans). */
export const EXERCISE_LEVELS: Record<ExerciseId, number> = {
  "push-up": 1,
  squat: 1,
  "glute-bridge": 1,
  "bird-dog": 1,
  plank: 2,
  lunges: 2,
  "mountain-climbers": 2,
  burpees: 3,
};

export function plannedExerciseIds(level: number, minutes: number): ExerciseId[] {
  const count = minutes === 5 ? 2 : minutes === 10 ? 3 : 5;
  return EXERCISE_IDS.filter((id) => EXERCISE_LEVELS[id] <= level).slice(0, count);
}

export const guestCreateSchema = z.object({
  /** Client-generated guest UUID (identifier only, not a credential). */
  id: z.string().uuid().optional(),
  username: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[A-Za-z0-9 _-]+$/, "letters, numbers, spaces, _ and - only"),
  level: z.union([z.literal(1), z.literal(2)]).optional(),
  minutes: z.union([z.literal(5), z.literal(10), z.literal(20)]).optional(),
  goal: z.string().trim().max(60).optional(),
});

export type GuestCreateRequest = z.infer<typeof guestCreateSchema>;

export const guestResponseSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  createdAt: z.string().datetime(),
});

export type GuestResponse = z.infer<typeof guestResponseSchema>;

export const activityPostSchema = z.object({
  guestId: z.string().uuid(),
  date: dateKeySchema,
  exerciseId: z.enum(EXERCISE_IDS),
  completed: z.boolean(),
});

export type ActivityPostRequest = z.infer<typeof activityPostSchema>;

export const streaksSchema = z.object({
  current: z.number().int().nonnegative(),
  longest: z.number().int().nonnegative(),
  totalDays: z.number().int().nonnegative(),
  freezesLeft: z.number().int().min(0).max(1),
});

export type StreaksResponse = z.infer<typeof streaksSchema>;

export const activityResponseSchema = z.object({
  guestId: z.string().uuid(),
  date: dateKeySchema,
  exerciseId: z.enum(EXERCISE_IDS),
  completed: z.boolean(),
  streaks: streaksSchema,
});

export type ActivityResponse = z.infer<typeof activityResponseSchema>;

export const activityListResponseSchema = z.object({
  completions: z.record(z.string(), z.array(z.enum(EXERCISE_IDS))),
  completedDays: z.array(dateKeySchema),
  streaks: streaksSchema,
});

export type ActivityListResponse = z.infer<typeof activityListResponseSchema>;

export const leaderboardEntrySchema = z.object({
  username: z.string(),
  currentStreak: z.number().int().nonnegative(),
  totalDays: z.number().int().nonnegative(),
  longestStreak: z.number().int().nonnegative(),
});

export type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>;

export const leaderboardResponseSchema = z.object({
  entries: z.array(leaderboardEntrySchema),
});

export type LeaderboardResponse = z.infer<typeof leaderboardResponseSchema>;

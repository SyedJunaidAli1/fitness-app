export type Level = 1 | 2 | 3;

/** Single source of truth for level names shown across Today, cards and filters. */
export const LEVEL_LABEL: Record<Level, string> = {
  1: "Beginner",
  2: "Intermediate",
  3: "Advanced",
};

export interface Exercise {
  id: string;
  name: string;
  /** 1 = beginner, 2 = intermediate, 3 = advanced */
  level: Level;
  minutes: number;
  equipment: string;
  /** Live tutorial search on YouTube (video providers credited in README). */
  url: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: "push-up",
    name: "Push-Ups",
    level: 1,
    minutes: 3,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=beginner+push+up+tutorial+correct+form",
  },
  {
    id: "squat",
    name: "Bodyweight Squats",
    level: 1,
    minutes: 3,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=bodyweight+squat+tutorial+beginners+correct+form",
  },
  {
    id: "glute-bridge",
    name: "Glute Bridge",
    level: 1,
    minutes: 3,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=glute+bridge+exercise+tutorial+beginners",
  },
  {
    id: "bird-dog",
    name: "Bird Dog",
    level: 1,
    minutes: 2,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=bird+dog+exercise+tutorial+correct+form",
  },
  {
    id: "plank",
    name: "Plank Hold",
    level: 2,
    minutes: 3,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=plank+exercise+correct+form+beginner+tutorial",
  },
  {
    id: "lunges",
    name: "Walking Lunges",
    level: 2,
    minutes: 4,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=walking+lunges+correct+form+tutorial",
  },
  {
    id: "mountain-climbers",
    name: "Mountain Climbers",
    level: 2,
    minutes: 3,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=mountain+climbers+exercise+tutorial+beginner",
  },
  {
    id: "burpees",
    name: "Burpees (Beginner)",
    level: 3,
    minutes: 4,
    equipment: "None",
    url: "https://www.youtube.com/results?search_query=beginner+burpee+tutorial+low+impact",
  },
];

export const exerciseById = new Map(EXERCISES.map((e) => [e.id, e]));

export interface Prefs {
  level: Level;
  /** Minutes available per day: 5, 10 or 20 */
  minutes: 5 | 10 | 20;
  goal: string;
}

/**
 * Today's plan: exercises at or below the user's level, sized to their time.
 * Picks the exercises closest to the chosen level first so picking
 * Intermediate/Advanced actually changes the plan (stable within a level).
 */
export function plannedExercises(prefs: Prefs): Exercise[] {
  const count = prefs.minutes === 5 ? 2 : prefs.minutes === 10 ? 3 : 5;
  return EXERCISES.filter((e) => e.level <= prefs.level)
    .map((exercise, order) => ({ exercise, order }))
    .sort(
      (a, b) =>
        Math.abs(a.exercise.level - prefs.level) -
          Math.abs(b.exercise.level - prefs.level) || a.order - b.order,
    )
    .slice(0, count)
    .map(({ exercise }) => exercise);
}

/** Clearly-labelled sample friends for the demo leaderboard (no real data). */
export interface DemoFriend {
  name: string;
  currentStreak: number;
  totalDays: number;
}

export const DEMO_FRIENDS: DemoFriend[] = [
  { name: "Aarav (sample)", currentStreak: 12, totalDays: 48 },
  { name: "Sara (sample)", currentStreak: 9, totalDays: 41 },
  { name: "Rohan (sample)", currentStreak: 7, totalDays: 35 },
  { name: "Meera (sample)", currentStreak: 5, totalDays: 22 },
  { name: "Kabir (sample)", currentStreak: 3, totalDays: 18 },
];

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  /** Minimum longest streak (days) required. */
  thresholdDays: number;
}

export const BADGES: BadgeDef[] = [
  { id: "first-step", title: "First Step", description: "Complete your first day", thresholdDays: 1 },
  { id: "three-day", title: "Getting Started", description: "3-day longest streak", thresholdDays: 3 },
  { id: "week-warrior", title: "Week Warrior", description: "7-day longest streak", thresholdDays: 7 },
  { id: "consistent", title: "Consistent Pro", description: "30-day longest streak", thresholdDays: 30 },
  { id: "unstoppable", title: "Unstoppable", description: "100-day longest streak", thresholdDays: 100 },
  { id: "legend", title: "Legend", description: "365-day longest streak", thresholdDays: 365 },
];

/** Demo rewards only — no real coupon codes are issued by this prototype. */
export interface RewardDef {
  id: string;
  title: string;
  description: string;
  points: number;
}

export const REWARDS: RewardDef[] = [
  { id: "theme", title: "Lime Theme Pack", description: "Demo reward — unlocks alternate app themes", points: 100 },
  { id: "mystery-badge", title: "Mystery Badge Box", description: "Demo reward — a surprise collectible badge", points: 250 },
  { id: "student-pass", title: "Student Discount Pass", description: "Demo reward — placeholder for future partner offers", points: 750 },
];

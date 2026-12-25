import { useEffect, useState } from "react";
import { plannedExercises, type Prefs } from "./fitness";

export interface StoredState {
  /** Server guest identifier (UUID), created at onboarding when online. */
  guestId: string | null;
  username: string | null;
  prefs: Prefs | null;
  /** dateKey -> exercise ids completed that day */
  completions: Record<string, string[]>;
  /** Days where the full plan was completed (drives streaks). */
  completedDays: string[];
  demoSeeded: boolean;
  /** In-app streak-at-risk reminder (local to this device). */
  reminderEnabled: boolean;
  /** "HH:MM" local time after which the at-risk banner appears. */
  reminderTime: string;
  /** Placeholder coupons the user marked as claimed (no real codes exist). */
  claimedCoupons: string[];
}

export const EMPTY_STATE: StoredState = {
  guestId: null,
  username: null,
  prefs: null,
  completions: {},
  completedDays: [],
  demoSeeded: false,
  reminderEnabled: false,
  reminderTime: "20:00",
  claimedCoupons: [],
};

const KEY = "fitness-app-v1";

interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function storage(): StorageLike | undefined {
  const value: unknown = Reflect.get(globalThis, "localStorage");
  return value as StorageLike | undefined;
}

/** Local (yyyy-mm-dd) calendar key for a date. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

function diffDays(a: string, b: string): number {
  const pa = a.split("-").map(Number);
  const pb = b.split("-").map(Number);
  const da = Date.UTC(pa[0], pa[1] - 1, pa[2]);
  const db = Date.UTC(pb[0], pb[1] - 1, pb[2]);
  return Math.round((db - da) / 86400000);
}

export interface Streaks {
  current: number;
  longest: number;
  /** Freezes left this calendar month (1 per month). */
  freezesLeft: number;
}

/**
 * Streaks with a no-guilt twist: total progress is never erased, and a
 * single missed day is covered by that month's freeze (when available)
 * instead of breaking the streak.
 */
export function computeStreaks(completedDays: string[]): Streaks {
  const days = [...new Set(completedDays)].sort();
  const freezesUsedByMonth = new Map<string, number>();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;

  for (const day of days) {
    if (prev === null) {
      run = 1;
    } else {
      const gap = diffDays(prev, day);
      if (gap === 1) {
        run += 1;
      } else if (gap === 2) {
        const missedMonth = addDays(prev, 1).slice(0, 7);
        const used = freezesUsedByMonth.get(missedMonth) ?? 0;
        if (used < 1) {
          freezesUsedByMonth.set(missedMonth, used + 1);
          run += 1;
        } else {
          run = 1;
        }
      } else {
        run = 1;
      }
    }
    longest = Math.max(longest, run);
    prev = day;
  }

  const today = todayKey();
  let current = 0;
  if (days.length > 0) {
    const last = days[days.length - 1];
    const gapToToday = diffDays(last, today);
    const yesterdaysMonth = addDays(today, -1).slice(0, 7);
    const freezeUsedForYesterday = (freezesUsedByMonth.get(yesterdaysMonth) ?? 0) >= 1;
    if (gapToToday === 0 || gapToToday === 1) {
      current = runOfLast(days, freezesUsedByMonth);
    } else if (gapToToday === 2 && !freezeUsedForYesterday) {
      // Yesterday was missed but this month's freeze can still cover it.
      current = runOfLast(days, freezesUsedByMonth);
    } else {
      current = 0;
    }
  }

  const thisMonth = today.slice(0, 7);
  const usedThisMonth = freezesUsedByMonth.get(thisMonth) ?? 0;
  return { current, longest, freezesLeft: Math.max(0, 1 - usedThisMonth) };
}

function runOfLast(
  days: string[],
  freezesUsedByMonth: Map<string, number>,
): number {
  // Re-walk to find the run ending at the last day (with freeze rules).
  let run = 0;
  let prev: string | null = null;
  const used = new Map(freezesUsedByMonth);
  for (const day of days) {
    if (prev === null) {
      run = 1;
    } else {
      const gap = diffDays(prev, day);
      if (gap === 1) run += 1;
      else if (gap === 2) {
        const missedMonth = addDays(prev, 1).slice(0, 7);
        if ((used.get(missedMonth) ?? 0) < 1) {
          used.set(missedMonth, (used.get(missedMonth) ?? 0) + 1);
          run += 1;
        } else run = 1;
      } else run = 1;
    }
    prev = day;
  }
  return run;
}

/** Load + persist the local prototype state (localStorage on web). */
export function useStoredState() {
  const [state, setState] = useState<StoredState>(EMPTY_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const s = storage();
      const raw = s ? s.getItem(KEY) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage is the intended external-system sync
      if (raw) setState({ ...EMPTY_STATE, ...(JSON.parse(raw) as StoredState) });
    } catch {
      // Storage unavailable (e.g. SSR/export) — keep the empty state.
    }
    setLoaded(true);
  }, []);

  const update = (next: StoredState) => {
    setState(next);
    try {
      const s = storage();
      if (s) s.setItem(KEY, JSON.stringify(next));
    } catch {
      // Non-fatal: state still works in-memory for this session.
    }
  };

  return { state, update, loaded };
}

export function toggleExercise(
  state: StoredState,
  exerciseId: string,
): StoredState {
  const today = todayKey();
  const doneToday = new Set(state.completions[today] ?? []);
  const wasDone = doneToday.has(exerciseId);
  if (wasDone) doneToday.delete(exerciseId);
  else doneToday.add(exerciseId);

  const completions = { ...state.completions, [today]: [...doneToday] };

  let completedDays = state.completedDays;
  if (state.prefs) {
    const plan = plannedExercises(state.prefs);
    const allDone = plan.every((e) => doneToday.has(e.id));
    if (allDone && !completedDays.includes(today)) {
      completedDays = [...completedDays, today];
    } else if (!allDone && wasDone) {
      // Only un-checking an exercise can take back today's completed day.
      // Checking extra quick exercises never erases a day already earned.
      completedDays = completedDays.filter((d) => d !== today);
    }
  }

  return { ...state, completions, completedDays };
}

/** Demo helper: fill the last 6 days so wrapped/heatmap/badges are testable. */
export function seedDemoActivity(state: StoredState): StoredState {
  if (!state.prefs) return state;
  const plan = plannedExercises(state.prefs);
  const completions = { ...state.completions };
  const completedDays = new Set(state.completedDays);
  for (let i = 6; i >= 1; i--) {
    const day = addDays(todayKey(), -i);
    completions[day] = plan.map((e) => e.id);
    completedDays.add(day);
  }
  return {
    ...state,
    completions,
    completedDays: [...completedDays].sort(),
    demoSeeded: true,
  };
}

/** 200 points per level after level 1. */
export function levelInfo(points: number) {
  const perLevel = 200;
  const level = Math.floor(points / perLevel) + 1;
  const intoLevel = points % perLevel;
  return {
    level,
    progress: intoLevel / perLevel,
    pointsToNext: perLevel - intoLevel,
  };
}

export function totalPoints(state: StoredState): number {
  const exerciseCount = Object.values(state.completions).reduce(
    (sum, ids) => sum + ids.length,
    0,
  );
  return exerciseCount * 10 + state.completedDays.length * 25;
}

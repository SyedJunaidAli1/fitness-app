import type { StreaksResponse } from "@fitness/shared";

function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function diffDays(a: string, b: string): number {
  const pa = a.split("-").map(Number);
  const pb = b.split("-").map(Number);
  return Math.round(
    (Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000,
  );
}

/**
 * Server-side version of the client's streak rules: a single missed day is
 * covered by that month's one freeze instead of breaking the streak.
 * `today` is supplied by the caller (client local date or server date).
 */
export function computeStreaks(
  completedDays: string[],
  today: string,
): StreaksResponse {
  const days = [...new Set(completedDays)].sort();
  const freezesUsedByMonth = new Map<string, number>();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;

  const walk = (applyFreeze: boolean) => {
    let r = 0;
    let p: string | null = null;
    for (const day of days) {
      if (p === null) {
        r = 1;
      } else {
        const gap = diffDays(p, day);
        if (gap === 1) {
          r += 1;
        } else if (gap === 2 && applyFreeze) {
          const missedMonth = addDays(p, 1).slice(0, 7);
          const used = freezesUsedByMonth.get(missedMonth) ?? 0;
          if (used < 1) {
            freezesUsedByMonth.set(missedMonth, used + 1);
            r += 1;
          } else {
            r = 1;
          }
        } else {
          r = 1;
        }
      }
      longest = Math.max(longest, r);
      p = day;
    }
    return r;
  };

  const finalRun = walk(true);

  let current = 0;
  if (days.length > 0) {
    const last = days[days.length - 1];
    const gapToToday = diffDays(last, today);
    const yesterdaysMonth = addDays(today, -1).slice(0, 7);
    const freezeUsedForYesterday =
      (freezesUsedByMonth.get(yesterdaysMonth) ?? 0) >= 1;
    if (
      gapToToday === 0 ||
      gapToToday === 1 ||
      (gapToToday === 2 && !freezeUsedForYesterday)
    ) {
      current = finalRun;
    }
  }

  const thisMonth = today.slice(0, 7);
  const usedThisMonth = freezesUsedByMonth.get(thisMonth) ?? 0;
  return {
    current,
    longest,
    totalDays: days.length,
    freezesLeft: Math.max(0, 1 - usedThisMonth),
  };
}

/**
 * Given a user's activities grouped by date, return the dates where the
 * full server-side plan was completed. Users without saved prefs count any
 * day with at least one completed exercise.
 */
export function completedDaysFromActivities(
  byDate: Map<string, string[]>,
  plannedIds: string[] | null,
): string[] {
  const days: string[] = [];
  for (const [date, exerciseIds] of byDate) {
    const done = new Set(exerciseIds);
    const complete = plannedIds
      ? plannedIds.every((id) => done.has(id))
      : done.size > 0;
    if (complete) days.push(date);
  }
  return days.sort();
}

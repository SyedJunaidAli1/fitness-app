# One-page note — Fitness App prototype

## User
A fitness beginner (the 20-year-old in the brief) who starts motivated, misses
a few days, finds the same routine boring, and has nobody noticing whether
they showed up.

## Problem
Starting is easy; staying consistent is hard. Generic plans ignore the
person's level, time and equipment, and strict streak-to-zero mechanics punish
exactly the people who need a comeback path.

## What was built (mobile web, no login, no install)
- **4-step onboarding** (username, level, minutes/day, goal) → a personal daily
  plan; no password, just a guest profile.
- **Four-tab app (Today, Squad, Rewards, Wrapped):** Today holds the streak
  card, squad strip, today's flow and Quick Exercises — short bodyweight
  exercises (no equipment), each with a live YouTube tutorial link and one-tap
  logging. Completing the day's plan completes the day.
- **Streaks, no-guilt rules:** progress is never erased, one freeze per month
  covers a single missed day, and the copy always invites a fresh start.
- **Friends leaderboard** ranked by current streak, with badge tiers (Starter →
  Spark → Iron → Legend, plus Comeback for returning players). Achievements
  (First Step → Week Warrior → Consistent Pro → …) live in the Rewards tab.
  Guests sync to the server: add friends by username, accept requests, and
  the board narrows to you + accepted friends. Labelled sample friends are
  only a fallback when the API is unreachable.
- **Challenges:** 3/7/14-day consistency duels against a friend, with
  progress counted server-side from completed workout days.
- **Points, levels & rewards:** exercises and completed days earn points and
  XP levels toward demo rewards (no real coupon codes — placeholders only).
- **Monthly Wrapped:** workout days, active minutes, longest streak, best
  weekday and month, a calendar heatmap, year-to-date stats, a story-style
  card, device share-sheet sharing, and a downloadable story PNG.
- **Backend:** Next.js API (`/api/guests`, `/api/activity`, `/api/friends`,
  `/api/challenges`, `/api/leaderboard`, `/api/health`) with Zod validation,
  Drizzle + Neon PostgreSQL, server-side streak computation, and a shared
  contract package. The app merges server activities back on load
  (new-device restore) and keeps working locally offline.

## Main decisions (and why)
1. **Local-first state** (localStorage) because the brief requires the app to
   open with no login/installation and no real people's data; guest-backend
   sync is the planned next step, not a silent assumption.
2. **Demo data is labelled demo** (friends, rewards, seeded activity) instead
   of fake-real data, keeping the "no real personal data / no fake coupons"
   constraints honest.
3. **Freeze + never-erase progress** over hard streak breaks, matching the
   "motivating without guilt" expectation and the Day-2/Day-7/after-a-miss
   questions in the brief.
4. **Built shared package** (`tsc` → `dist/`) for reliable Expo + Next.js
   consumption in the Bun monorepo; TypeScript pinned to `~6.0.3` because the
   latest TS broke lint/tooling in this toolchain.
5. **Design per brief:** dark theme (`#050706` bg, `#B7FF00` accent, `#F4F7F2` /
   `#A4AEA5` text), one clear main action per screen, floating bottom bar,
   mobile-only layout that stays phone-shaped on desktop.

## Next improvements
Real push notifications (reminders are in-app banners for now); native
iOS/Android store build via EAS (Android bundle compiles; no APK/AAB yet);
public deployment (local-only by choice for this submission);
post-workout reflection (mood/energy) for personal insights. Coupons remain
placeholders by design — no real codes are issued.

## Exercise video credit
"Tutorials" buttons link to YouTube search results for form guidance
(exercise names are generic movements). Replacing these with licensed/owned
videos is a production step.

# One-page note — RepUp (Fitness App) prototype

## User
A fitness beginner (the 20-year-old in the brief) who starts motivated, misses
a few days, finds the same routine boring, and has nobody noticing whether
they showed up.

## Problem
Starting is easy; staying consistent is hard. Generic plans ignore the
person's level, time and equipment, and strict streak-to-zero mechanics punish
exactly the people who need a comeback path.

## What was built (Expo: Android via Expo Go + web, no login, no install)
- **4-step onboarding** (username, level, minutes/day, goal) → a personal daily
  plan; no password, just a guest profile. Includes a one-tap **"Explore with
  sample data (demo)"** button so first-time reviewers can immediately try a
  6-day streak, rewards, leaderboard, and Wrapped.
- **Four-tab app (Today, Squad, Rewards, Wrapped):** Today holds the streak
  card (Monday-first week strip, longest streak, total days, monthly freeze
  status), a squad strip ("N of M on a streak") with a one-tap **Invite**
  button (device share sheet / clipboard), today's flow and **Quick
  Exercises** — all bodyweight moves as tinted icon cards with a short
  subtitle; tap a row to log it (lime check badge appears), or tap the lime
  circle to open a live YouTube tutorial. Completing the day's plan completes
  the day with a celebratory spring animation and banner.
- **In-app streak reminders:** pick a reminder time (18:00 / 20:00 / 21:00) in
  Wrapped; if today's workout is still open after that time, Today shows a
  **"Streak at risk"** banner. Stored on-device — these are in-app banners, not
  OS push notifications.
- **Streaks, no-guilt rules & Easy Comeback:** progress is never erased, one
  freeze per month covers a single missed day, and previewing or returning from
  a missed day reveals an **Easy Comeback** card with a **3-Min Reset** flow
  (just one gentle move counts as showing up).
- **Friends leaderboard** ranked by current streak, with badge tiers (Starter →
  Spark → Iron → Legend, plus Comeback for returning players), smooth
  `LayoutAnimation` rank movement with an `↑ N` rank-up badge, and spring
  Cheer/Nudge actions. Achievements (First Step → Week Warrior → Consistent Pro
  → …) live in the Rewards tab. Guests sync to the server: add friends by
  username, accept requests, and the board narrows to you + accepted friends.
  Labelled sample friends are only a fallback when the API is unreachable.
- **Challenges:** 3/7/14-day consistency duels against a friend, with
  progress counted server-side from completed workout days.
- **Points, levels & rewards:** 10 pts per logged exercise + 25 pts per
  completed day, a new level every 200 pts with an animated progress bar, and
  **Streak Coupons** that unlock at streak thresholds (no real coupon codes —
  placeholders only). Claiming shows "Placeholder claimed", persists per
  device, and fires smooth unlock/claim spring animations and banners; a
  two-column achievements grid (First Step → Week Warrior → Consistent Pro → …)
  lives here too.
- **Monthly Wrapped:** a 4-slide segmented story card with custom SVG
  illustrations, prev/next arrows and a slide counter — workout days and
  consistency %, month-over-month pace ("beating last month by N days"),
  active minutes, longest streak, best weekday and best month, plus the
  onboarding goal. Also a calendar with weekday headers and a workout/today
  legend, year-to-date stats, an animated **Milestone Recap Dialog** with
  rotating proud-moment affirmations, device share-sheet/copy sharing, a
  downloadable RepUp story PNG, reminder settings, and demo/reset controls.
- **Demo & reset controls:** sample 6-day activity can be loaded from
  onboarding or Wrapped; Today's **"Demo: Preview missed day"** button
  simulates a miss so the freeze and Easy Comeback states can be reviewed
  without waiting. Wrapped offers **"Reset demo & start fresh"** / **"Reset
  local data"**, returning the app to onboarding. All sample data is labelled.
- **Backend:** Next.js API (`/api/guests`, `/api/activity`, `/api/friends`,
  `/api/challenges`, `/api/leaderboard`, `/api/health`) with Zod validation,
  Drizzle + Neon PostgreSQL, server-side streak computation, and a shared
  contract package. The app merges server activities back on load
  (new-device restore) and keeps working locally offline.

## Main decisions (and why)
1. **Local-first state** (localStorage) because the brief requires the app to
   open with no login/installation and no real people's data. A guest profile
   syncs to the backend when reachable (and restores activity on a new device);
   when the API is offline the app keeps working locally with clearly labelled
   sample data, and server sync never blocks the UI.
2. **Demo data is labelled demo** (friends, rewards, seeded activity) instead
   of fake-real data, keeping the "no real personal data / no fake coupons"
   constraints honest.
3. **Freeze + never-erase progress** over hard streak breaks, matching the
   "motivating without guilt" expectation and the Day-2/Day-7/after-a-miss
   questions in the brief.
4. **Built shared package** (`tsc` → `dist/`) for reliable Expo + Next.js
   consumption in the Bun monorepo; TypeScript pinned to `~6.0.3` because the
   latest TS broke lint/tooling in this toolchain.
5. **Design per brief:** dark theme (`#050706` bg, `#101A10` radial top glow
   via `react-native-svg`, `#B7FF00` accent, `#F4F7F2` / `#A4AEA5` text,
   `Manrope` web font fallback for Gilroy), one clear main action per screen,
   floating bottom bar, mobile-only layout that stays phone-shaped on desktop.
6. **Native `Animated` + `LayoutAnimation` over heavy GIF/Lottie bundles:**
   keeps motion crisp at 60fps across streak completions, leaderboard shifts,
   reward unlocks, and the Wrapped Milestone Recap Dialog with zero extra
   dependencies or broken offline assets.

## Exercise video credit
"Tutorials" buttons link to YouTube search results for form guidance
(exercise names are generic movements). Replacing these with licensed/owned
videos is a production step.

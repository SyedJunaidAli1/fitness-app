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
- **3-question onboarding** (level, minutes/day, goal) → a personal daily plan.
- **Exercise panel** on Home and in the Workouts tab: short bodyweight
  exercises (no equipment), each with a live YouTube tutorial link and a
  one-tap "Mark done". Completing the day's plan completes the day.
- **Streaks, no-guilt rules:** progress is never erased, one freeze per month
  covers a single missed day, and the copy always invites a fresh start.
- **Friends leaderboard** ranked by current streak, with rank badges and a
  personal badge shelf (First Step → Week Warrior → Consistent Pro → …).
  Friends shown are labelled sample/demo data.
- **Points & rewards:** exercises and completed days earn points toward demo
  rewards (no real coupon codes in this prototype).
- **Monthly Wrapped:** workout days, active minutes, longest streak, best
  weekday, a calendar heatmap, and a story-style card to share via the device
  share sheet / clipboard.
- **Backend foundation:** Next.js API with a validated `GET /api/health`,
  Drizzle + Neon PostgreSQL config, and a shared Zod contract package.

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
Guest accounts with server-side streak/XP calculation; real friend invites
and a live leaderboard; "streak at risk" evening reminders; real partner
coupons delivered server-side; native iOS/Android build; post-workout
reflection (mood/energy) for personal insights.

## Exercise video credit
"Tutorials" buttons link to YouTube search results for form guidance
(exercise names are generic movements). Replacing these with licensed/owned
videos is a production step.

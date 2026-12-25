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
  plan; no password, just a guest profile. Includes a one-tap **"Explore with
  sample data (demo)"** button so first-time reviewers can immediately try a
  6-day streak, rewards, leaderboard, and Wrapped.
- **Four-tab app (Today, Squad, Rewards, Wrapped):** Today holds the streak
  card, squad strip, today's flow and Quick Exercises — short bodyweight
  exercises (no equipment), each with a live YouTube tutorial link, tinted icon
  cards, and one-tap logging. Completing the day's plan completes the day with
  a celebratory spring animation and banner.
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
- **Points, levels & rewards:** exercises and completed days earn animated XP
  progress toward demo rewards (no real coupon codes — placeholders only), with
  smooth unlock/claim spring animations and banners.
- **Monthly Wrapped:** workout days, active minutes, longest streak, best
  weekday and month, a calendar heatmap, year-to-date stats, animated story
  slides with floating ambient particles, a personalized **Milestone Recap
  Dialog** with rotating proud-moment affirmations, device share-sheet sharing,
  and a downloadable story PNG.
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
5. **Design per brief:** dark theme (`#050706` bg, `#101A10` radial top glow
   via `react-native-svg`, `#B7FF00` accent, `#F4F7F2` / `#A4AEA5` text,
   `Manrope` web font fallback for Gilroy), one clear main action per screen,
   floating bottom bar, mobile-only layout that stays phone-shaped on desktop.
6. **Native `Animated` + `LayoutAnimation` over heavy GIF/Lottie bundles:**
   keeps motion crisp at 60fps across streak completions, leaderboard shifts,
   reward unlocks, and the Wrapped Milestone Recap Dialog with zero extra
   dependencies or broken offline assets.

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

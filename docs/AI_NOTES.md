# AI notes

## Tools used
- OpenCode coding agent (initial build, UI-consistency pass across all tabs,
  docs refresh) and Antigravity coding agent (UI/UX refinements, animations,
  Wrapped modal, typography/glow, SVG illustrations), including the Expo agent
  CLI (`bunx @expo/agent-cli`) for SDK 58 docs, package installation at
  SDK-matched versions, typecheck and lint.
- OpenCode's in-app browser was used to click through the Expo web build
  (onboarding → sample data → all four tabs → placeholder claim → Badge Tiers →
  Start flow) and check the console for errors.
- The `ask-first` skill (installed from github.com/pingarnab/simple-skills)
  for resolving material decisions before acting: confidence policy
  (risk-based), Neon handling (placeholder env first, live URL added later),
  Bun workspaces, built shared package, and repository name/visibility.
- Framework scaffolding CLIs: `create-expo-app` (blank-typescript, SDK 58)
  and hand-written Next.js 16 API app in the same monorepo.

## Key prompts / instructions followed
1. Product/architecture spec: Expo + Next.js + Neon/Drizzle monorepo, guest
   identity later, features roadmap, and "architecture only first, no
   unnecessary screens".
2. Challenge slides: one idea done well; no login/install; mobile-only;
   exact dark/lime design tokens; one main action per screen; no passwords,
   API keys, real personal data, or medical claims in the submission.
3. User follow-ups: streaks that break on a miss, achievements, coupons,
   monthly wrapped, Instagram-story sharing, friends leaderboard with badges,
   exercise panel with live links, mobile format; Quick Exercises reference
   alignment; smooth streak/leaderboard/reward interactions; personalized
   Wrapped Milestone Recap Dialog with proud-moment dialogues; Manrope font &
   ambient `#101A10` top glow; Easy Comeback 3-min reset; one-tap sample demo
   preview; and a full UI/UX consistency pass across all four tabs against the
   shared mobile reference (safe areas, Android nav bar, centered phone-width
   layout, consistent labels, working Start flow, no duplicated content,
   responsive Wrapped calendar, persisted placeholder claims).
4. Final docs pass: review `docs/ONE_PAGE.md` and these notes against the
   shipped code so no implemented feature is left out and no stale
   "next step" claims remain.

## Decisions delegated to the AI (reviewed in commits)
- Reframed hard streak-breaks as freeze-covered, never-erase progress to
  satisfy the no-guilt brief while keeping streak motivation.
- Labelled demo friends/rewards/sample activity instead of simulating real
  people or real coupon codes.
- Used built-in React Native `Animated` + `LayoutAnimation` (chosen via
  `ask-first`) for Wrapped particles, slide transitions, and the Milestone
  Recap Dialog instead of adding GIF or Lottie dependencies that could bloat
  the bundle or break offline.
- Kept existing shared `EXERCISE_IDS` intact when restyling Quick Exercises to
  match the UI reference so backend activity sync stays Zod-valid.
- Rendered the `#101A10` top ambient glow with the already-installed
  `react-native-svg` (`RadialGradient`) and loaded `Manrope` on web via Google
  Fonts stylesheet so the design tokens match cleanly with zero new packages.
- Used the same `react-native-svg` for the custom Wrapped slide and Milestone
  Recap illustrations; added no GIF/Lottie/image assets.
- Used `react-native-safe-area-context` (`SafeAreaProvider` + `useSafeAreaInsets`)
  for status-bar padding and bottom-bar clearance above the Android navigation
  bar, plus a shared `CONTENT_MAX_WIDTH = 520` so content and the floating bar
  stay in a centered phone-width column on web/tablet.
- Kept a single `LEVEL_LABEL` map and made `plannedExercises` pick exercises
  nearest the chosen level (Beginner/Intermediate/Advanced), so onboarding
  choices produce different plans; un-checking a quick exercise only removes
  today's completed day when today was already complete (legacy/existing days
  are never erased by toggling an extra move).
- Quick Exercises rows log the move; the lime circle always opens the tutorial
  (with a separate check badge for done) so the affordance is never swapped.
- Persisted placeholder coupon claims in `claimedCoupons` and excluded claimed
  coupons from the "ready" count; claiming only marks "Placeholder claimed" and
  never issues a code.
- Built `@fitness/shared` before API/mobile build/dev scripts via root scripts,
  and added `apps/mobile/vercel.json` so web deploys resolve the workspace
  package; the legacy `/exercises` route redirects to Today.
- Demo/reset actions are always labelled demo, and resetting returns to
  onboarding; the one-tap onboarding demo button seeds the last 6 days so
  streaks, badges, leaderboard and Wrapped can be reviewed immediately.

## Bugs found by the AI during verification (and fixed)
- Latest TypeScript (7.x) removed options this toolchain needs and broke
  typescript-eslint — pinned TypeScript to `~6.0.3` workspace-wide.
- `tsc` crashed with stack overflow because Expo's base tsconfig has
  `allowJs` without excluding `dist/`, so it type-checked the minified web
  export bundles — fixed by excluding `dist` in the mobile tsconfig.
- React Compiler lint flagged one-time localStorage hydration in an effect —
  kept the effect with a targeted, commented lint suppression.
- Caught and moved a newly added streak-celebration `useEffect` above early
  returns in `apps/mobile/src/app/index.tsx` so React hooks always execute
  in the same order.
- Expo's package installer failed its config-plugin auto-add step after
  installing correct versions — added the `expo-router` plugin in `app.json`
  directly.
- Android edge-to-edge layout hid content under the status bar and the
  floating bottom bar under the navigation bar — fixed with safe-area insets
  and centered content; verified layout on web at mobile widths.
- Today's Start button opened the workout plan off-screen, making it look
  unresponsive — it now toggles to "Continue X-Min Flow" and scrolls directly
  to "Today's workout".
- Level labels disagreed across screens ("Beginner flow") and
  Intermediate/Advanced returned the same beginner list — unified
  `LEVEL_LABEL` and made `plannedExercises` level-aware.
- Un-checking a previously completed quick exercise could erase an already
  earned day after a plan change — now only today's day is recalculated.
- Rewards claims were lost on tab switch (and after reload) and the ready
  count included claimed coupons — persisted claims, excluded claimed coupons,
  and added the placeholder note.
- Wrapped's fixed-width calendar cells misaligned on narrow phones, the stats
  row was duplicated, and share text/PNG still said "Fitness App" — rebuilt the
  Monday-first weekday-aligned calendar, removed the duplicate, and rebranded
  to RepUp (`repup-wrapped.png`).
- Legacy `/exercises` route still showed a stale fifth screen — now redirects
  to Today.
- Fixed a tab-transition flash, rank-up pill contrast, and onboarding spacing
  (commit `689e263`).

## Human verification
All claims above were checked by running the code: shared build, mobile and
API typechecks, Expo lint, Expo Web export, Next.js production build, live
`/api/health` against Neon, and a `SELECT 1` database round-trip. After the
UI-consistency pass, typecheck, lint and web export were re-run and all four
tabs were clicked through in the Expo web build with seeded demo data
(onboarding, Start flow scroll, placeholder claim, Badge Tiers, Wrapped
calendar). There is no Android SDK/emulator on the build machine, so the native
Android runtime is verified by the user on a physical phone via Expo Go.
Secrets (the Neon URL) exist only in the git-ignored `apps/api/.env.local` and
were verified absent from the committed tree by search.

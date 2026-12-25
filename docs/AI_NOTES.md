# AI notes

## Tools used
- OpenCode coding agent (initial build) and Antigravity coding agent (UI/UX
  refinements, animations, Wrapped modal, typography/glow, and docs refresh),
  including the Expo agent CLI (`bunx @expo/agent-cli`) for SDK 58 docs,
  package installation at SDK-matched versions, typecheck and lint.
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
   ambient `#101A10` top glow; Easy Comeback 3-min reset; and one-tap sample
   demo preview.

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

## Human verification
All claims above were checked by running the code: shared build, mobile and
API typechecks, Expo lint, Expo Web export, Next.js production build, live
`/api/health` against Neon, and a `SELECT 1` database round-trip. Secrets
(the Neon URL) exist only in the git-ignored `apps/api/.env.local` and were
verified absent from the committed tree by search.

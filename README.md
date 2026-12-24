# RepUp (Fitness App) — Consistency Companion

Mobile-first fitness app focused on helping beginners stay consistent with
exercise: *"Help people stay consistent and move forward."*

RepUp is a working mobile-first prototype: 4-step onboarding (username, level,
time per day, goal) → a daily bodyweight plan with live YouTube tutorial links
→ streaks with a monthly freeze and no-guilt rules → a four-tab app (Today,
Squad, Rewards, Wrapped) with a friends leaderboard, challenges, badge tiers,
achievements, placeholder coupons (no real codes) and a monthly wrapped with a
calendar and shareable story card. State is local-first in `localStorage` and
syncs to the guest API (`/api/guests`, `/api/activity`, `/api/friends`,
`/api/challenges`, `/api/leaderboard`); streaks are computed on the server.

## Monorepo structure

```
fitness-app/
├── apps/
│   ├── mobile/          # Expo + Expo Router + TypeScript (fitness-mobile)
│   └── api/             # Next.js Route Handlers + Zod (fitness-api)
├── packages/
│   └── shared/          # @fitness/shared — Zod schemas/types, built to dist/
├── package.json         # Bun workspaces root
├── .env.example         # Placeholder env vars (no secrets)
└── README.md
```

Tooling: **Bun workspaces** (`bun install` at the root installs everything and
links `@fitness/shared` into both apps).

## Architecture decisions

- **Expo (SDK 58) + Expo Router** for the mobile app, routes under
  `apps/mobile/src/app/`, verified on **Expo Web** (`expo export --platform web`
  bundles successfully). Styling uses React Native `StyleSheet` (allowed by the
  spec) to keep the SDK 58 setup minimal and robust.
- **Next.js (16) Route Handlers** for the API. Only endpoint so far:
  `GET /api/health` → `{ status, service, db, timestamp }`, validated with the
  shared Zod schema. All future endpoints validate input with Zod and keep
  business logic (streak/achievement/leaderboard calculations) on the server.
- **Shared package is built** (`tsc` → `dist/`, `NodeNext` resolution) and
  consumed from its built output by both apps — the most reliable option for
  Metro + Next.js in a monorepo.
- **Database:** Neon PostgreSQL via Drizzle ORM + `@neondatabase/serverless`.
  The client is lazy: with no `DATABASE_URL` the API still runs and reports
  `"db": "not-configured"`. Initial schema has only the `users` table (guest
  identity foundation); remaining entities from the product plan are added with
  the features that need them. A first migration was generated with
  `drizzle-kit generate` but **not applied** yet.
- **No authentication yet.** Per the plan, the initial prototype will use a
  guest UUID stored locally + a username, with no login screens. Guest UUIDs
  are identifiers, not credentials — the server must not trust client-submitted
  XP/streak/reward values when those features land.
- **TypeScript is pinned to `~6.0.3`** across the workspace. The very latest
  TypeScript (7.x) removed options this toolchain relies on and broke
  typescript-eslint (`ts-api-utils` errors in lint); the pin matches the Expo
  template and all typechecks/lint pass with it.
- Expo packages were installed with `bunx @expo/agent-cli install` (SDK-matched
  versions) and Expo code follows the SDK 58 docs via `@expo/agent-cli`.

## Environment variables

Copy `.env.example` to `apps/api/.env.local` and set a real Neon
`DATABASE_URL` there. `.env.local` is git-ignored and must **never** be
committed. `EXPO_PUBLIC_API_URL` points the mobile app at the API.

## Local development

Prerequisites: Bun 1.4+ (developed with Bun 1.4.5 / Node 26).

```bash
bun install                 # install all workspaces
bun run build:shared        # build @fitness/shared -> dist/

# API (http://localhost:3000/api/health)
bun run dev:api

# Mobile web app (Expo dev server, mobile format)
bun run dev:mobile
```

Useful checks:

```bash
bun run build:shared                                   # shared package
cd apps/mobile && bunx @expo/agent-cli typecheck       # mobile types
cd apps/mobile && bunx @expo/agent-cli lint            # mobile lint
cd apps/mobile && bunx expo export --platform web      # verify Expo Web bundles
cd apps/api && bun run build                           # verify Next.js builds
cd apps/api && bunx drizzle-kit generate               # regenerate SQL migration
```

Verified during scaffolding: shared build, mobile + API typechecks, Expo lint,
Expo Web export (886 modules bundled), Next.js production build, live
`GET /api/health` returning `db: "configured"` against Neon, and a direct
`SELECT 1` round-trip to Neon.

## Deployment

Status: **local only for now** (chosen so testing needs no extra accounts).
When ready:

- **API:** deploy `apps/api` to Vercel (project root directory `apps/api`),
  set `DATABASE_URL` in Vercel env vars.
- **Mobile web:** run `bunx expo export --platform web` in `apps/mobile` and
  host the static `dist/` output on any static host / Vercel, with
  `EXPO_PUBLIC_API_URL` set to the deployed API origin at build time.

## Server sync (implemented)

Onboarding now also picks a username; the app generates a guest UUID,
registers it via `POST /api/guests`, and syncs every exercise check-off to
`POST /api/activity`. The server recomputes streaks from stored activities
and saved prefs (never trusting client streak/XP); on load the app merges
server activities back (new-device restore). `GET /api/leaderboard` ranks
guests — only you + accepted friends when `guestId` is passed and you have
friends. Friend requests (`/api/friends`, by username, accept/decline) and
3/7/14-day consistency challenges (`/api/challenges`, server-counted
progress) are implemented. The mobile app keeps working locally when the
API is unreachable and falls back to labelled sample friends. Migrations
have been applied to Neon; the local `apps/api/.env.local` supplies
`DATABASE_URL` (never committed).

## Next steps (planned, not yet built)

Real push notifications (reminders are in-app for now) → native store build
via EAS (Android JS bundle verified with `expo export --platform android`;
no APK/AAB produced yet) → public deployment. Coupons stay **placeholders
by design**: rewards unlock labelled demo items only, no real coupon codes
are issued. The Wrapped screen's "Load sample activity" button seeds local
demo days for testing.

Submission docs: `docs/ONE_PAGE.md` (user, decisions, next improvements) and
`docs/AI_NOTES.md` (tools, prompts, and fixes made during the build).

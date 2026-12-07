# Progress & Handoff — Folyn

Living handoff log so you can pick up this project seamlessly on another computer or in a fresh AI session. **Never store real secrets or connection strings in this file.**

---

## 1. Project Snapshot
- **App Name:** **Folyn** (target Vercel subdomain: `folyn.vercel.app`)
- **Positioning:** Multi-Tenant Portfolio & Resume Engine for **Developers & Builders** — developer-first UX (optional GitHub repo import) backed by a universal portfolio/resume data model.
- **Hard Constraints:** \$0/month free tiers only (Supabase Free Tier + Vercel Hobby + GitHub OAuth/public REST API); zero AI/LLM APIs in the app; `pnpm` locked.

---

## 2. Current Status

| Milestone | Status | Summary & Verification |
| --- | --- | --- |
| **Phase 0 — Foundation Docs** | **Complete** | `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/MILESTONES.md` created and aligned. |
| **M1.1 — App Scaffold & Health** | **Complete** | Next.js 16 (App Router), strict TS, Tailwind v4, shadcn/ui (`Button`, `Card`, `Badge`), Vitest, `.env.example`, Folyn branding, and `GET /api/health`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test` (1 test), `pnpm build`. |
| **M1.2 — DB Schema & Supabase Clients** | **Complete** | Installed `@supabase/supabase-js`, `@supabase/ssr`, `drizzle-orm`, `postgres`, `drizzle-kit`, `dotenv`; created `src/lib/env.ts`, `src/lib/supabase/*`, 6-table schema (`src/db/schema/*`), `src/db/index.ts`, `drizzle.config.ts`, `0000_init_schema.sql`, `0001_rls_policies.sql`, `src/db/sql/storage-policies.sql`, and live `SELECT 1` probe in `/api/health`. Verified: `pnpm db:migrate`, live Transaction Pooler `SELECT 1`, all 6 tables with RLS enabled, `pnpm typecheck`, `pnpm lint`, `pnpm test` (`6` tests), `pnpm build`. |
| **M1.3 — Authentication Flows** | **Complete** | Implemented `/login`, `/signup`, `/auth/callback`, `src/proxy.ts` (Next.js 16 Proxy convention), `src/server/actions/auth.actions.ts`, `src/lib/auth/redirect.ts`, `src/lib/validation/auth.ts`, `Input`/`Label` UI primitives, and auth-protected `/dashboard` & `/onboarding` starter pages. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M1.4 — Tenant Onboarding & Ownership Guard** | **Complete** | Implemented `src/lib/tenancy/reserved-slugs.ts`, `src/lib/validation/slug.ts`, `src/lib/tenancy/resolver.ts`, `src/lib/tenancy/auth.ts` (`requireOwnedTenant`), `src/server/repositories/tenants.repo.ts`, `src/server/actions/onboarding.actions.ts`, `/onboarding` slug-claim flow (`ClaimSlugForm`), and `requireOwnedTenant()` guard on `/dashboard`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M1.5 — Dashboard Shell, Profile & Publish** | **Complete** | Implemented `src/app/dashboard/layout.tsx`, `DashboardSidebar`, `PublishStatusBanner`, Dashboard Overview, `/dashboard/profile` (`AvatarUploadCard`, `ProfileEditorForm`), `src/lib/utils/url.ts`, `src/lib/validation/profile.ts`, `src/lib/supabase/storage.ts`, `src/server/actions/profile.actions.ts`, and profile/publish mutations in `tenants.repo.ts`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M1.6 — Projects CRUD (Reference Section)** | **Complete** | Implemented `src/lib/validation/project.ts`, `src/lib/validation/common.ts`, `src/lib/utils/image-file.ts`, `src/server/repositories/projects.repo.ts`, `src/server/actions/projects.actions.ts`, `/dashboard/projects` (`ProjectForm`, `ProjectItemCard`), `src/app/dashboard/error.tsx`, and activated Projects nav + Overview counter. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M1.7 — ViewModel, Minimal Theme & Public/Preview** | **Complete** | Implemented `src/lib/portfolio/view-model.ts`, `src/lib/portfolio/themes.ts`, `src/lib/portfolio/queries.ts`, `ThemeRenderer`, `MinimalTheme`, public `/u/[username]` (`notFound()` on draft/unknown), private `/dashboard/preview`, and updated banner/sidebar links. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **Skill Extraction Checkpoint** | **Complete** | Extracted 3 repo-local skills under `.agents/skills/`: `add-tenant-section`, `add-portfolio-theme`, and `db-migration`, and updated `AGENTS.md` Section 5. |
| **M1.8 — Remaining Content Sections** | **Complete** | Implemented `Experiences`, `Skills`, and `Social Links` (`/dashboard/experiences`, `/dashboard/skills`, `/dashboard/links`) following `.agents/skills/add-tenant-section/SKILL.md`, wired repos into `queries.ts`, updated `MinimalTheme` date/proficiency formatting and Dashboard Overview counts, and added unit tests. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M1.9 — Bento Theme & Theme Switcher** | **Complete (Phase 1 MVP Done)** | Implemented `BentoTheme`, shared pure `src/components/themes/format.ts`, `ThemeRenderer` dispatch, `updateThemeSchema`, `updateTenantTheme`, `updateThemeAction`, and `ThemeSwitcherCard` in `/dashboard/profile`. Verified: zero forbidden imports in `src/components/themes/`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M2.1 — GitHub Public Repo Importer** | **Complete** | Implemented `src/lib/github/client.ts`, `src/lib/validation/github.ts`, `importGitHubProjects` + `listImportedGitHubRepoIdsByTenant` in `projects.repo.ts`, `src/server/actions/github.actions.ts`, `GitHubRepoImporter` on `/dashboard/projects`, and unit tests (`tests/unit/github.test.ts`). Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M2.2 — Section Visibility, Ordering & Accent** | **Complete** | Implemented `src/lib/validation/settings.ts`, `updateTenantAccentColor` & `updateTenantSectionConfig` in `tenants.repo.ts`, `src/server/actions/settings.actions.ts`, `AccentColorCard` on `/dashboard/profile`, `SectionOrderCard` on `/dashboard/settings`, Settings nav in `DashboardSidebar`, and unit tests (`tests/unit/settings.test.ts`). Verified: `pnpm next typegen`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M2.3 — Dynamic OpenGraph Cards** | **Complete** | Implemented `getSiteUrl()` in `src/lib/env.ts`, `src/lib/portfolio/og.ts`, `getPublishedOgSummaryByUsername()` in `src/lib/portfolio/queries.ts`, `src/app/u/[username]/opengraph-image.tsx` (`next/og`), `metadataBase` + OG/Twitter metadata wiring, and unit tests (`tests/unit/og.test.ts`). Verified: `pnpm next typegen`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M2.4 — Lightweight Privacy-Friendly Analytics** | **Complete (Phase 2 Done)** | Implemented `src/lib/validation/analytics.ts`, `src/server/repositories/analytics.repo.ts`, `POST /api/analytics` (published-only, hostname-only referrer, zero PII/IPs), `PortfolioAnalyticsTracker` beacon on `/u/[username]` with pure `data-analytics-*` attributes in Minimal & Bento themes, `AnalyticsSummaryCard` on `/dashboard`, and unit tests (`tests/unit/analytics.test.ts`). Verified: `pnpm next typegen`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M3.1 — Automated Unit & Tenant-Isolation Tests (Vitest)** | **Complete** | Added in-memory PGlite Postgres harness (`tests/integration/helpers/*`), cross-tenant isolation & draft-safety & `requireOwnedTenant()` integration suites (`tests/integration/*`), `tests/unit/url-and-reorder.test.ts`, and `test:unit` / `test:integration` scripts. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **M3.2 — End-to-End Smoke Tests (Playwright)** | **Complete** | Installed `@playwright/test`, configured `playwright.config.ts` + Vitest/ESLint exclusions, and created `tests/e2e/smoke.spec.ts` (zero-secret smoke checks for landing, auth routes, protected redirects, 404/reserved handles, and API contracts) plus opt-in `public-portfolio.spec.ts` and `authenticated-dashboard.spec.ts`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. |
| **M3.3 — GitHub Actions CI & Vercel Cron Health Check** | **Complete** | Created `.github/workflows/ci.yml` (`next typegen`, `typecheck`, `lint`, `test`, `build`, `test:e2e`), `vercel.json` (`GET /api/health` cron `0 0 */4 * *`), zero-DB-safe `tests/e2e/smoke.spec.ts`, and `tests/unit/ci-config.test.ts`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. |
| **M3.4 — Documentation & Vercel Deployment Checklist** | **Complete (Phases 0–3 Code Complete)** | Created `README.md` (architecture diagram, local `pnpm` setup, env vars, testing, and Vercel Hobby + Supabase production checklist) and updated `docs/PROGRESS.md` & `docs/MILESTONES.md`. Verified: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`. |
| **Pre-Production Hardening** | **Complete** | Fixed production DB singleton pool leak (`src/db/index.ts`), skipped anonymous Supabase proxy round-trips & cached per-request auth/portfolio queries (`src/proxy.ts`, `src/lib/tenancy/auth.ts`, `src/lib/portfolio/queries.ts`), filtered analytics `topReferrers` strictly to `page_view` + added zero-PII origin/payload/bot/rate-limit guards (`src/server/repositories/analytics.repo.ts`, `src/lib/analytics/guards.ts`, `src/app/api/analytics/route.ts`), and added image magic-byte validation + orphaned `portfolio-assets` cleanup on avatar/project updates and deletions (`src/lib/utils/image-file.ts`, `src/lib/supabase/storage.ts`, `profile.actions.ts`, `projects.actions.ts`). Verified: `pnpm next typegen`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. |
| **Vercel Production Performance & Security Audit** | **Complete** | Pinned Vercel Serverless Functions to Singapore (`"regions": ["sin1"]` in `vercel.json`) to match Supabase `ap-southeast-1`, replaced double remote `supabase.auth.getUser()` calls with local JWT verification (`auth.getClaims()` with automatic fallback in `src/lib/supabase/session-user.ts`), enabled 60s Edge ISR + on-demand `revalidatePath` on `/u/[username]` and CDN `Cache-Control` headers on `/u/[username]/opengraph-image`, collapsed Dashboard Overview from 9 queries to 3 (`getTenantOverviewCounts` + conditional analytics aggregation), skipped unchanged rows in all 6 reorder loops, added `loading="lazy" decoding="async"` on project thumbnails, and added baseline HTTP security headers in `next.config.ts`. |
| **Split Theme & Printable Resume** | **Complete** | Added `SplitTheme` (`split`, sticky desktop sidebar + mobile scroll-spy section nav), ATS-friendly `/u/[username]/resume` (ISR + on-demand revalidation) and `/dashboard/preview/resume`, print CSS (`@page` + `print:hidden`), `onboarding/loading.tsx`, and sparse-data hardening (`tests/unit/sparse-data.test.ts`, `tests/unit/resume.test.ts`). |
| **Post-Deploy Audit Polish & Hardening** | **Complete** | Fixed `PortfolioAnalyticsTracker` to capture button-based `resume_click` on `PrintResumeButton`, linked printable `/u/[username]/resume` (and draft `/dashboard/preview/resume`) from all 4 themes + Settings, moved `/api/analytics` rate-limiting before DB lookup + added `try/catch` 503 handling, added `AbortSignal.timeout(8000)` to GitHub repo fetches, sanitized raw Supabase error strings (`storage.ts`, `auth.actions.ts`), added root `not-found.tsx`, `error.tsx`, `global-error.tsx`, `onboarding/error.tsx`, and `robots.ts`, fixed `DashboardSidebar` nested active state & horizontal mobile nav, contained `SplitTheme` accent glow (`absolute`), added 2-step confirm delete for Avatar/Resume removal, and patched Windows `cross-spawn` / `minimatch` dev advisories via `pnpm.overrides`. |

---

## 3. Locked Architectural Decisions & Learned Gotchas
- **1:1 Tenancy:** `tenants.user_id` is unique (1 portfolio per user for MVP).
- **Theme Storage:** `tenants.theme_key` is `varchar(32)` validated via TypeScript union (`'minimal' | 'bento' | 'terminal' | 'split'`) + Zod (avoids Postgres `ENUM` migrations).
- **Universal Portfolio Fields:** `projects.tags` (`text[]`) is labeled *Tech Stack / Tags* in UI; `social_links.platform` supports `github`, `linkedin`, `x`, `dribbble`, `behance`, `instagram`, `youtube`, `devto`, `website`, `email`, and `custom`.
- **Tooling Version Pins:**
  - `typescript` is pinned to `<6.1.0` (`6.0.3`) because `typescript-eslint@8.x` (via `eslint-config-next@16.4.6`) does not yet support TypeScript 7.0.
  - `eslint` is pinned to `^9`.
- **Next.js 16 Convention Confirmed:** Next.js `16.4.6` uses `src/proxy.ts` (`export async function proxy(request: NextRequest)`) instead of deprecated `middleware.ts`.
- **Supabase Transaction Pooler (`postgres.js`):** Always keep `prepare: false` and `max_pipeline: 1` in `src/db/index.ts` (`PG_POOL_OPTIONS`). Pipelining multiple statements onto one pooled connection (`max_pipeline > 1`) causes Supavisor (port `6543`) to stall on concurrent `Promise.all` dashboard queries.
- **Route Typegen Before Typecheck:** Run `pnpm next typegen` before `pnpm typecheck` whenever adding new App Router routes so `.next/dev/types/validator.ts` stays in sync.
- **Env Single Source of Truth:** All app environment variables live in `src/lib/env.ts` and `.env.example`, and must stay documented in Section 5 below (guarded by `tests/unit/env-sync.test.ts`).
- **Zero-Secret Test Suites:** `pnpm test` runs offline via PGlite in-process Postgres (zero live DB required), and `pnpm test:e2e` runs zero-secret core Playwright smoke checks once Chromium is installed (`pnpm exec playwright install chromium`).
- **User-Friendly UI Copy Standard:** All user-facing UI labels, descriptions, placeholders, and error messages must use plain, everyday language—never expose internal bucket names (`portfolio-assets`), DB/backend names (`PostgreSQL`, `RLS`, `Drizzle`, `Supabase`), internal concepts (`tenant`, `slug`, `PortfolioViewModel`, `MIME types`), CSS variable names, or internal file paths (enforced as Rule 9 in `AGENTS.md`).

---

## 4. External Free-Tier Setup Checklist
- [x] Create Supabase Free Tier project `folyn` (Southeast Asia / Singapore; **Enable Data API: ON**, **Grant API access to new tables automatically: OFF**, **Enable RLS on new tables automatically: ON**).
- [x] Create git-ignored `.env.local` on work machine (never committed).
- [x] Configure Supabase Auth URLs (`Site URL: http://localhost:3000`, Redirect URL: `http://localhost:3000/auth/callback`) — verified for `M1.3`.
- [x] Create GitHub OAuth App (`folyn(local)`) & connect to Supabase Auth GitHub provider — verified live OAuth redirect to `github.com`.
- [x] Create Supabase Storage bucket `portfolio-assets` (Public, `2 MB` max, `image/jpeg, image/png, image/webp, application/pdf`) + owner-scoped RLS policies — completed for `M1.5` (add `application/pdf` in bucket settings for PDF resume uploads).
- [x] Import `jeremycayabyab/folyn` to Vercel Hobby, set the 5 production environment variables (`NEXT_PUBLIC_APP_URL` = live domain), and confirm **Project Settings -> Functions -> Function Region** is set to **Singapore (`sin1`)** to match Supabase `ap-southeast-1`.
- [x] Add `https://<your-vercel-domain>/auth/callback` (and update Site URL) in Supabase Auth -> URL Configuration.
- [x] Run post-deploy live smoke checks (`/api/health`, `/login`, `/dashboard`, `/u/[username]`, `/u/[username]/opengraph-image`).

---

## 5. How to Resume on Your Personal Computer
1. Clone the repository, install dependencies, and download the Playwright Chromium binary:
   ```bash
   git clone https://github.com/jeremycayabyab/folyn.git
   cd folyn
   pnpm install
   pnpm exec playwright install chromium
   ```
   *(Requires Node 22/24 and `pnpm`.)*
2. Create `.env.local` from `.env.example` and paste your 5 values:
   - `NEXT_PUBLIC_APP_URL=http://localhost:3000` (set to your production URL on Vercel)
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (**Connect -> Framework (Next.js) -> `.env.local`** or **Project Settings -> API Keys**)
   - `DATABASE_URL` (**Connect -> Direct -> Transaction pooler**, port `6543`)
   - `DIRECT_DATABASE_URL` (**Connect -> Direct -> Session pooler**, port `5432`)
3. Verify your local environment is healthy (`pnpm test` runs offline via PGlite; core `pnpm test:e2e` requires no test credentials, while `E2E_PUBLIC_USERNAME` / `E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` enable optional live specs):
   ```bash
   pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e
   ```
4. Prompt your AI agent with:
   > Read `AGENTS.md`, `docs/PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, and `docs/MILESTONES.md`, then continue with the `Next Up` milestone in `docs/PROGRESS.md`.

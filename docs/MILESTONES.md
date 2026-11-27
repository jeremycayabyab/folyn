# Milestones — Multi-Tenant Portfolio Engine (Developers & Builders)

Each milestone is a small, testable vertical slice. After finishing each milestone, summarize in plain English **what** was built and **why** it was designed that way before moving to the next one.

---

## Phase 0 — Design & Foundation (Complete)
- [x] `AGENTS.md` (locked stack, security invariants, verification commands, skills policy)
- [x] `docs/ARCHITECTURE.md` (folder structure, tenancy, auth/RLS, ViewModel contract, health probe)
- [x] `docs/DATA_MODEL.md` (6-table Drizzle blueprint, indexes, reserved slugs, RLS SQL)
- [x] `docs/MILESTONES.md` (this roadmap)

---

## Phase 1 — Core MVP

### M1.1 — App Scaffold & Health Endpoint (Complete)
- [x] Next.js (App Router, strict TypeScript), Tailwind CSS, shadcn/ui base setup, `pnpm` verification scripts (`typecheck`, `lint`, `test`, `test:e2e`, `build`, `db:generate`, `db:migrate`), `.env.example`, and `GET /api/health` (`src/app/api/health/route.ts`).
- **Acceptance Criteria:** `pnpm typecheck`, `pnpm lint`, and `pnpm build` succeed cleanly; `/api/health` returns JSON status without leaking env details.

### M1.2 — Database Schema, Migrations & Supabase Clients (Complete)
- [x] `@supabase/ssr` client/server/middleware helpers, Drizzle client (`prepare: false` on `DATABASE_URL`), all 6 schema files (`src/db/schema/*`), `drizzle.config.ts`, initial SQL migration (`0000_init_schema.sql`), defense-in-depth RLS migration (`0001_rls_policies.sql`), Storage SQL (`src/db/sql/storage-policies.sql`), and live `SELECT 1` probe in `GET /api/health`.
- [x] Applied migrations to Supabase via `pnpm db:migrate` and verified live Transaction Pooler `SELECT 1` plus `relrowsecurity = true` across all 6 tables.

### M1.3 — Authentication Flows (Complete)
- [x] Login (`/login`), Signup (`/signup`), GitHub OAuth + Email/Password flows, `/auth/callback` route handler, and `src/proxy.ts` refreshing sessions and protecting `/dashboard` + `/onboarding` (plus server-side `getUser()` defense-in-depth checks).
- [x] Open-redirect sanitization (`sanitizeNextPath`) and auth validation/redirect unit tests pass.

### M1.4 — Tenant Onboarding & Ownership Guard (Complete)
- [x] `src/lib/tenancy/reserved-slugs.ts`, `src/lib/validation/slug.ts`, `src/lib/tenancy/resolver.ts`, `requireOwnedTenant()` in `src/lib/tenancy/auth.ts`, `src/server/repositories/tenants.repo.ts`, and `/onboarding` `/u/[username]` slug claim flow.
- [x] Reserved slugs (`admin`, `api`, `dashboard`, `u`, etc.) and invalid slug formats rejected via Zod; `/dashboard` resolves ownership server-side via `requireOwnedTenant()`.

### M1.5 — Dashboard Shell, Profile Editor, Avatar Upload & Publish Toggle (Complete)
- [x] Dashboard sidebar layout (`src/app/dashboard/layout.tsx`) with `PublishStatusBanner`, Overview dashboard (`src/app/dashboard/page.tsx`), Profile editor (`/dashboard/profile`), safe URL sanitizer (`src/lib/utils/url.ts`), validated image upload helper (`src/lib/supabase/storage.ts` -> `portfolio-assets`), and Draft/Publish toggle.
- [x] Server-derived `requireOwnedTenant()` enforces ownership across all profile & publish mutations; unit tests verify URL safety, profile Zod validation, and 2 MB image/path scoping.

### M1.6 — Projects CRUD (Reference Section Pattern — Complete)
- [x] `src/lib/validation/project.ts`, `src/lib/validation/common.ts`, `src/lib/utils/image-file.ts`, `src/server/repositories/projects.repo.ts`, `src/server/actions/projects.actions.ts`, `/dashboard/projects` CRUD + reorder + feature UI, and `src/app/dashboard/error.tsx`.
- [x] Every repository operation enforces server-derived `tenantId`; unsafe URLs (`javascript:`, `data:`) are rejected; unit tests verify slugification, tag parsing, and URL/schema guards.

### M1.7 — `PortfolioViewModel`, `Minimal` Theme, Public Route & Private Draft Preview (Complete)
- [x] `src/lib/portfolio/view-model.ts`, `src/lib/portfolio/themes.ts`, `src/lib/portfolio/queries.ts`, `src/components/themes/ThemeRenderer.tsx`, `MinimalTheme.tsx`, public `/u/[username]` + `not-found.tsx`, and private `/dashboard/preview`.
- [x] Public `/u/[username]` strictly queries `is_published = true` and returns HTTP 404 for drafts/unknown slugs; `/dashboard/preview` renders owner drafts via `ThemeRenderer`; unit tests verify ViewModel sanitization and section normalization.

> **★ Skill Extraction Checkpoint (Complete):**
> Extracted Folyn's proven patterns into repo-local `.agents/skills/` runbooks:
> - [x] `add-tenant-section` (Zod schema -> tenant-scoped repo -> Server Action -> Dashboard CRUD UI -> ViewModel wiring)
> - [x] `add-portfolio-theme` (`PortfolioViewModel` -> pure theme component -> `ThemeRenderer` registration)
> - [x] `db-migration` (schema edit -> `pnpm drizzle-kit generate` -> RLS check -> `pnpm db:migrate`)

### M1.8 — Remaining Content Sections (`Experiences`, `Skills`, `Social Links` — Complete)
- [x] Zod validation, tenant-scoped repositories, Server Actions, and Dashboard CRUD UIs for `/dashboard/experiences`, `/dashboard/skills`, and `/dashboard/links`, plus `queries.ts` and `MinimalTheme` formatting updates.
- [x] All 3 sections enforce server-derived `tenantId` via `requireOwnedTenant()`, allow safe URLs (`https`/`http`/`mailto` for social links), and pass unit validation tests.

### M1.9 — `Bento` Theme & Theme Switcher (Complete — Phase 1 MVP Complete)
- [x] `src/components/themes/bento/BentoTheme.tsx`, `src/components/themes/format.ts`, `ThemeRenderer.tsx` dispatch, `THEME_DEFINITIONS` (`bento` enabled), and `ThemeSwitcherCard` in `/dashboard/profile` (`updateThemeAction` + `updateTenantTheme`).
- [x] Switching between `minimal` and `bento` renders the exact same `PortfolioViewModel` cleanly across mobile and desktop with zero DB/Supabase/Server imports inside `src/components/themes/`.

---

## Phase 2 — Builder & Developer Polish

### M2.1 — GitHub Public Repository Importer (Complete)
- [x] Unauthenticated GitHub REST client (`src/lib/github/client.ts`), Zod validation (`src/lib/validation/github.ts`), Server Actions (`src/server/actions/github.actions.ts`), repo picker in `/dashboard/projects` (`GitHubRepoImporter.tsx`), and duplicate prevention via `(tenant_id, github_repo_id)`.
- [x] User enters a GitHub username, previews public repos (with fork filter), and imports selected repos into `projects` with zero duplicate entries on re-import.

### M2.2 — Section Visibility, Ordering & CSS Accent Theming (Complete)
- [x] `src/lib/validation/settings.ts`, `updateTenantAccentColor` & `updateTenantSectionConfig` in `src/server/repositories/tenants.repo.ts`, `src/server/actions/settings.actions.ts`, `/dashboard/settings` (`SectionOrderCard.tsx`), `AccentColorCard.tsx` in `/dashboard/profile`, Settings link in `DashboardSidebar.tsx`, and unit tests (`tests/unit/settings.test.ts`).
- [x] Hidden sections do not render on `/u/[username]`; reordered sections and custom `--portfolio-accent` hex colors reflect in both `Minimal` and `Bento` themes.

### M2.3 — Dynamic OpenGraph Cards (Complete)
- [x] `getSiteUrl()` in `src/lib/env.ts`, `src/lib/portfolio/og.ts`, `getPublishedOgSummaryByUsername()` in `src/lib/portfolio/queries.ts`, `src/app/u/[username]/opengraph-image.tsx` powered by `next/og`, `metadataBase` + OpenGraph/Twitter metadata in `layout.tsx` and `/u/[username]/page.tsx`, and unit tests (`tests/unit/og.test.ts`).
- [x] Published portfolios generate a crisp dynamic 1200x630 PNG card containing display name, headline, and username; unpublished/unknown usernames return 404.

### M2.4 — Lightweight Privacy-Friendly Analytics (Complete — Phase 2 Done)
- [x] `src/lib/validation/analytics.ts`, `src/server/repositories/analytics.repo.ts`, `src/app/api/analytics/route.ts` (Zod-validated, hostname-only referrer, zero PII/IPs), proxy bypass for `/api/analytics`, pure `data-analytics-*` attributes in `MinimalTheme` & `BentoTheme`, `PortfolioAnalyticsTracker.tsx` beacon on `/u/[username]`, `AnalyticsSummaryCard.tsx` on `/dashboard`, and unit tests (`tests/unit/analytics.test.ts`).
- [x] Public portfolio interactions record compact rows in `analytics_events` for published tenants only (drafts/unknown return 404); dashboard shows view, click, and top-referrer counts scoped to the signed-in owner.

---

## Phase 3 — Production Polish

### M3.1 — Automated Unit & Tenant-Isolation Tests (Vitest) (Complete)
- [x] Unit tests (`tests/unit/*` covering slug validation, reserved slugs, URL sanitization, `swapOrderedItems`, and `PortfolioViewModel` mapper) and in-memory PGlite Postgres integration tests (`tests/integration/helpers/*`, `tenant-isolation.test.ts`, `draft-safety.test.ts`, `require-owned-tenant.test.ts`).
- [x] `pnpm test` (`test:unit` + `test:integration`) passes 100% with explicit tests proving Tenant B cannot access or mutate Tenant A's records and drafts return 404.

### M3.2 — End-to-End Smoke Tests (Playwright) (Complete)
- [x] `@playwright/test` (`1.65.1`), `playwright.config.ts`, Vitest `tests/e2e/**` exclusion, ESLint ignores for `playwright-report/**` & `test-results/**`, `tests/e2e/smoke.spec.ts` (zero-secret landing, auth navigation, unauthenticated protected-route redirects, public 404/reserved-slug checks, `/api/health` & `/api/analytics` API contracts), plus opt-in `tests/e2e/public-portfolio.spec.ts` (`E2E_PUBLIC_USERNAME`) and `tests/e2e/authenticated-dashboard.spec.ts` (`E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD`).
- [x] `pnpm test:e2e` executes reliably against the local Next.js server with zero external credential requirements for core smoke checks.

### M3.3 — GitHub Actions CI & Vercel Cron Health Check (Complete)
- [x] `.github/workflows/ci.yml` (`next typegen`, `typecheck`, `lint`, `test`, `build`, Playwright Chromium E2E), `vercel.json` scheduling `GET /api/health` every 4 days (`0 0 */4 * *`), zero-DB CI-safe smoke checks (`tests/e2e/smoke.spec.ts`), and `tests/unit/ci-config.test.ts`.
- [x] Every push/PR runs automated verification in GitHub Actions with \$0 CI cost (public repo).

### M3.4 — Documentation & Vercel Deployment Checklist (Complete — Roadmap Ready for Live Deploy)
- [x] Polished `README.md` with Mermaid architecture diagram, local `pnpm` setup guide, environment variable docs, test commands, and step-by-step Vercel Hobby + Supabase production checklist.
- [ ] Live Vercel Hobby deployment & production smoke checks (checklist in `README.md` and `docs/PROGRESS.md` Section 4).

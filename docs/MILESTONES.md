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

### M1.2 — Database Schema, Migrations & Supabase Clients
- **Deliverables:** `@supabase/ssr` client/server/middleware helpers, Drizzle client (`prepare: false` on `DATABASE_URL`), all 6 schema files (`src/db/schema/*`), `drizzle.config.ts`, initial SQL migration, and defense-in-depth RLS + Storage SQL policies.
- **Acceptance Criteria:** Migration applies cleanly to Supabase via `pnpm db:migrate`; `GET /api/health` executes `SELECT 1` and returns `200 { "status": "ok" }`.

### M1.3 — Authentication Flows
- **Deliverables:** Login (`/login`), Signup (`/signup`), GitHub OAuth + Email/Password flows, `/auth/callback` route handler, and route middleware refreshing sessions and protecting `/dashboard` + `/onboarding`.
- **Acceptance Criteria:** Signing in via Email or GitHub establishes a valid session cookie; unauthenticated visits to `/dashboard` redirect to `/login`.

### M1.4 — Tenant Onboarding & Ownership Guard
- **Deliverables:** `src/lib/tenancy/reserved-slugs.ts`, `src/lib/validation/slug.ts`, `src/lib/tenancy/resolver.ts`, `requireOwnedTenant()` in `src/lib/tenancy/auth.ts`, and `/onboarding` page to claim `/u/[username]`.
- **Acceptance Criteria:** Reserved slugs (`admin`, `api`, `dashboard`, `u`, etc.) and invalid formats are rejected with clear messages; claiming a valid slug creates the 1:1 `tenants` row and redirects to `/dashboard`.

### M1.5 — Dashboard Shell, Profile Editor, Avatar Upload & Publish Toggle
- **Deliverables:** Dashboard layout with Draft/Published banner, Profile editor (`/dashboard/profile`), validated image upload helper (`src/lib/supabase/storage.ts` -> `portfolio-assets`), and Draft/Publish toggle.
- **Acceptance Criteria:** Owner can update `display_name`, `headline`, `bio`, `location`, `resume_url`, `contact_email`, upload an avatar under `{auth.uid()}/...`, and toggle `is_published`.

### M1.6 — Projects CRUD (Reference Section Pattern)
- **Deliverables:** `src/lib/validation/project.ts`, `src/server/repositories/projects.repo.ts`, `src/server/actions/projects.actions.ts`, safe URL sanitizer (`src/lib/utils/url.ts`), and `/dashboard/projects` CRUD + reorder UI.
- **Acceptance Criteria:** Owner can create, edit, reorder, feature, and delete projects; every repository call requires server-derived `tenantId`; unsafe URLs (`javascript:`, `data:`) are rejected.

### M1.7 — `PortfolioViewModel`, `Minimal` Theme, Public Route & Private Draft Preview
- **Deliverables:** `src/lib/portfolio/view-model.ts`, `src/lib/portfolio/queries.ts`, `src/components/themes/ThemeRenderer.tsx`, `MinimalTheme.tsx`, public `/u/[username]` + `not-found.tsx`, and private `/dashboard/preview`.
- **Acceptance Criteria:**
  - `/u/[username]` returns HTTP 404 when `is_published = false` or slug does not exist.
  - `/u/[username]` renders `MinimalTheme` from `PortfolioViewModel` when published.
  - `/dashboard/preview` renders drafts exclusively for the authenticated owner.

> **★ Skill Extraction Checkpoint (After M1.6 & M1.7):**
> Stop and prompt the user to extract our proven patterns into `.agents/skills/` runbooks:
> - `add-tenant-section` (Zod schema -> tenant-scoped repo -> Server Action -> Dashboard CRUD page)
> - `add-portfolio-theme` (`PortfolioViewModel` -> theme component -> `ThemeRenderer` registration)
> - `db-migration` (schema edit -> `pnpm db:generate` -> review SQL -> `pnpm db:migrate`)

### M1.8 — Remaining Content Sections (`Experiences`, `Skills`, `Social Links`)
- **Deliverables:** Validation schemas, repositories, Server Actions, and Dashboard CRUD UIs for `/dashboard/experiences`, `/dashboard/skills`, and `/dashboard/links`, plus `MinimalTheme` section rendering.
- **Acceptance Criteria:** All 3 sections support create/edit/delete/reorder scoped strictly by server-derived `tenantId` and appear on `/dashboard/preview` and `/u/[username]`.

### M1.9 — `Bento` Theme & Theme Switcher
- **Deliverables:** `src/components/themes/bento/BentoTheme.tsx`, theme registry (`src/lib/portfolio/themes.ts`), and theme switcher in Dashboard Profile.
- **Acceptance Criteria:** Switching between `minimal` and `bento` renders the exact same `PortfolioViewModel` cleanly on mobile and desktop without touching data queries.

---

## Phase 2 — Builder & Developer Polish

### M2.1 — GitHub Public Repository Importer
- **Deliverables:** Unauthenticated GitHub REST client (`src/lib/github/client.ts`), repo picker modal in `/dashboard/projects`, and duplicate prevention via `(tenant_id, github_repo_id)`.
- **Acceptance Criteria:** User enters a GitHub username, previews public repos, and imports selected repos into `projects` with zero duplicate entries on re-import.

### M2.2 — Section Visibility, Ordering & CSS Accent Theming
- **Deliverables:** `/dashboard/settings` UI to toggle visibility and reorder `section_config`, hex accent color picker in Profile, and `--portfolio-accent` CSS variable injection in `ThemeRenderer.tsx`.
- **Acceptance Criteria:** Hidden sections do not render on `/u/[username]`; reordered sections and custom accent colors reflect in both `Minimal` and `Bento` themes.

### M2.3 — Dynamic OpenGraph Cards
- **Deliverables:** `src/app/u/[username]/opengraph-image.tsx` powered by `next/og`.
- **Acceptance Criteria:** Published portfolios generate a crisp dynamic OG image containing display name, headline, and username; unpublished/unknown usernames return 404.

### M2.4 — Lightweight Privacy-Friendly Analytics
- **Deliverables:** `src/app/api/analytics/route.ts` (Zod-validated, hostname-only referrer, zero PII/IPs), client beacon for `page_view` / `project_click` / `social_click` / `resume_click`, and summary cards on `/dashboard`.
- **Acceptance Criteria:** Public portfolio interactions record compact rows in `analytics_events` for published tenants only; dashboard shows view & click counts scoped to the signed-in owner.

---

## Phase 3 — Production Polish

### M3.1 — Automated Unit & Tenant-Isolation Tests (Vitest)
- **Deliverables:** Unit tests (`tests/unit/*` for slug validation, reserved slugs, URL sanitization, `PortfolioViewModel` mapper) and integration tests (`tests/integration/*` verifying cross-tenant read/update/delete rejection and draft 404 safety).
- **Acceptance Criteria:** `pnpm test` passes 100% with explicit tests proving Tenant A cannot access or mutate Tenant B's records.

### M3.2 — End-to-End Smoke Tests (Playwright)
- **Deliverables:** `playwright.config.ts` and `tests/e2e/*` covering auth redirect, onboarding slug validation, project CRUD, preview, publish, and public `/u/[username]` rendering.
- **Acceptance Criteria:** `pnpm test:e2e` passes reliably against the local app.

### M3.3 — GitHub Actions CI & Vercel Cron Health Check
- **Deliverables:** `.github/workflows/ci.yml` (`typecheck`, `lint`, `test`, `build`) and `vercel.json` scheduling a polite periodic `GET /api/health` check (e.g., every 4 days).
- **Acceptance Criteria:** Every push/PR runs automated verification in GitHub Actions with \$0 CI cost (public repo).

### M3.4 — Documentation & Vercel Deployment Checklist
- **Deliverables:** Polished `README.md` with architecture diagram, local setup guide, environment variable docs, and step-by-step Vercel Hobby + Supabase production checklist (production Auth redirect URLs + GitHub OAuth app).
- **Acceptance Criteria:** Project deploys cleanly to Vercel Hobby at \$0/month and passes live smoke checks.

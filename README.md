# Folyn — Multi-Tenant Portfolio & Resume Engine

A **$0/month**, strict-TypeScript **multi-tenant portfolio and resume platform** built for **developers and builders**: claim your `/u/[username]` handle, curate projects (with optional 1-click GitHub import), experience, skills, and social links in a private dashboard, preview drafts safely at `/dashboard/preview`, and publish cleanly across switchable themes.

Zero AI/LLM APIs. Zero paid infrastructure. Runs entirely on **Vercel Hobby + Supabase Free Tier + GitHub Actions**.

---

## Features

- **Multi-Tenant Routing & Reserved-Slug Protection:** Validates lowercase handles (`^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$`, no `--`), blocks system slugs (`/dashboard`, `/api`, `/login`, `/u`, etc.), and isolates slug lookups inside `src/lib/tenancy/resolver.ts` so future subdomain routing requires no theme or repository changes.
- **Draft vs. Published Isolation:** Public `/u/[username]` and `/u/[username]/opengraph-image` strictly query `is_published = true` and return `404` for drafts or unknown handles. Private draft previews live exclusively at `/dashboard/preview`.
- **Developer-First CMS (`/dashboard`):**
  - Profile editor, avatar & project thumbnail uploads to Supabase Storage (`portfolio-assets`, 2 MB limit)
  - Full CRUD + reordering for **Projects**, **Experiences**, **Skills**, and **Social Links**
  - **GitHub Public Repository Importer** (`/dashboard/projects`) using unauthenticated GitHub REST API with duplicate prevention via `(tenant_id, github_repo_id)`
  - **Section Visibility, Ordering & `--portfolio-accent` Hex Theming** (`/dashboard/settings` & `/dashboard/profile`)
- **Pure Switchable Themes (`Minimal` & `Bento`):** Themes render purely from the canonical `PortfolioViewModel` via `ThemeRenderer.tsx` with zero Drizzle, Supabase, or Server Action imports.
- **Dynamic OpenGraph Cards:** `next/og` renders crisp `1200x630` PNG cards on `/u/[username]/opengraph-image` using the owner's live display name, headline, accent color, and theme (404 on drafts).
- **Cookie-Free, Privacy-Friendly Analytics:** `POST /api/analytics` validates events (`page_view`, `project_click`, `social_click`, `resume_click`), strips referrers to hostname-only, stores zero IPs/cookies/session IDs, and powers the owner-scoped summary card on `/dashboard`.

---

## Architecture

```mermaid
flowchart TD
  Visitor["Visitor Browser (/u/[username])"] --> Proxy["Next.js 16 Proxy (src/proxy.ts)"]
  Owner["Portfolio Owner (/dashboard)"] --> Proxy

  Proxy -->|Public published portfolio & OG| Queries["Portfolio Queries & ViewModel Mapper"]
  Proxy -->|Session refresh & auth guard| AuthGuard["requireOwnedTenant() (session.user.id)"]

  AuthGuard -->|Server-derived tenantId| Actions["Zod-Validated Server Actions"]
  Actions --> Repos["Drizzle ORM Repositories (src/server/repositories/*)"]
  Queries --> Repos

  Repos -->|DATABASE_URL :6543 Transaction Pooler| Pg[("Supabase PostgreSQL + RLS")]
  Storage["Owner Storage Upload"] --> Bucket[("Supabase Storage (portfolio-assets)")]

  Queries -->|Canonical PortfolioViewModel| Renderer["ThemeRenderer.tsx (--portfolio-accent)"]
  Renderer --> Minimal["MinimalTheme"]
  Renderer --> Bento["BentoTheme"]
  Queries --> OG["opengraph-image.tsx (next/og 1200x630)"]
```

### Security Invariants
1. **Server-Derived Ownership:** Every dashboard read/write calls `requireOwnedTenant()` (`session.user.id === tenant.user_id`) and passes the server-derived `tenantId` to repositories — client `tenantId`/`userId` inputs are never trusted.
2. **Defense-in-Depth RLS:** PostgreSQL Row Level Security is enabled on all 6 tables (`tenants`, `projects`, `experiences`, `skills`, `social_links`, `analytics_events`) and owner-prefixed on `portfolio-assets` (`{auth.uid()}/...`), without requiring `SUPABASE_SERVICE_ROLE_KEY`.
3. **Strict Validation & Link Sanitization:** All Server Actions and API payloads use Zod (`no any`) and allow only `https://`, `http://`, and `mailto:` links (blocking `javascript:`, `data:`, etc.).

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router + React `19`) + strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **UI & Styling:** Tailwind CSS v4 + shadcn/ui (`src/components/ui`) + `lucide-react`
- **Backend Platform:** Supabase Free Tier (PostgreSQL, GitHub OAuth & Email Auth via `@supabase/ssr`, Storage bucket `portfolio-assets`)
- **Data & Validation:** Drizzle ORM (`src/db`) + Zod (`src/lib/validation`)
- **Testing & CI:** Vitest (`tests/unit` + in-memory PGlite Postgres `tests/integration`), Playwright (`tests/e2e`), GitHub Actions CI, and Vercel Cron (`/api/health`)

---

## Local Development Setup

### Prerequisites
- Node.js `22+` (`24` recommended)
- `pnpm` (`corepack enable` or `npm i -g pnpm`)
- A free [Supabase](https://supabase.com) project (with migrations from `src/db/migrations/` and Storage bucket policies from `src/db/sql/storage-policies.sql` applied)

### 1. Clone & Install

```bash
git clone https://github.com/jeremycayabyab/folyn.git
cd folyn
pnpm install
pnpm exec playwright install chromium
```

### 2. Configure `.env.local`

Copy `.env.example` to `.env.local` and fill in your values (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical app URL (`http://localhost:3000` locally, `https://<your-domain>` in prod) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable / anon key |
| `DATABASE_URL` | Server secret | Supabase **Transaction Pooler** (`:6543`) connection string for runtime Drizzle queries (`prepare: false`) |
| `DIRECT_DATABASE_URL` | Server secret | Supabase **Session Pooler** (`:5432`) connection string for `drizzle-kit` migrations only |

Optional Playwright E2E opt-in variables (never required for CI or core smoke tests):

| Variable | Purpose |
| --- | --- |
| `PLAYWRIGHT_BASE_URL` | Target an already-running URL instead of starting Playwright's isolated server (`http://127.0.0.1:3100`) |
| `E2E_PUBLIC_USERNAME` | Enables `tests/e2e/public-portfolio.spec.ts` against a published handle |
| `E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` | Enables `tests/e2e/authenticated-dashboard.spec.ts` against a test account |

### 3. Apply Migrations & Start Dev Server

```bash
pnpm db:migrate
pnpm dev
```

Visit `http://localhost:3000` (health check at `http://localhost:3000/api/health`).

---

## Scripts & Verification

```bash
pnpm typecheck          # TypeScript check (tsc --noEmit)
pnpm lint               # ESLint check
pnpm test               # All Vitest unit + PGlite integration tests (offline, zero DB needed)
pnpm test:unit          # Unit tests only (tests/unit)
pnpm test:integration   # Tenant-isolation & draft-safety PGlite integration tests (tests/integration)
pnpm build              # Production Next.js build
pnpm test:e2e           # Playwright E2E smoke tests (runs cleanly on isolated port 3100)
pnpm db:generate        # Generate Drizzle SQL migrations from src/db/schema
pnpm db:migrate         # Apply Drizzle SQL migrations via DIRECT_DATABASE_URL
```

GitHub Actions (`.github/workflows/ci.yml`) automatically runs `next typegen`, `typecheck`, `lint`, `test`, `build`, and `test:e2e` on every push and PR to `main`.

---

## Vercel Hobby + Supabase Production Deployment Checklist

Follow these steps once to publish Folyn live at **$0/month**:

### 1. Deploy to Vercel Hobby
1. Go to [vercel.com/new](https://vercel.com/new) and import `jeremycayabyab/folyn` (Framework Preset: **Next.js**; `pnpm` is detected automatically).
2. Add the **5 environment variables** in **Project Settings -> Environment Variables** (for Production & Preview):
   - `NEXT_PUBLIC_APP_URL` = `https://<your-project>.vercel.app` (initially deploy once if needed to see the assigned domain, then update & redeploy)
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your Supabase publishable key
   - `DATABASE_URL` = Supabase **Transaction Pooler** URI (port **`6543`**)
   - `DIRECT_DATABASE_URL` = Supabase **Session Pooler** URI (port **`5432`**)
3. Trigger a **Deploy** (and verify `vercel.json` registers the `GET /api/health` cron schedule `0 0 */4 * *` under **Project Settings -> Cron Jobs**).

### 2. Configure Supabase Auth URLs for Production
1. In the Supabase Dashboard, open **Authentication -> URL Configuration**:
   - **Site URL:** `https://<your-project>.vercel.app`
   - **Redirect URLs:** keep `http://localhost:3000/auth/callback` (local dev) and add:
     - `https://<your-project>.vercel.app/auth/callback`
     - `https://*-<your-vercel-scope>.vercel.app/auth/callback` *(optional, if you want Auth on Preview URLs)*
2. **GitHub OAuth App (`folyn`):**
   - Your GitHub OAuth callback URL points to Supabase (`https://<your-project-ref>.supabase.co/auth/v1/callback`), so existing GitHub OAuth works in production immediately. Optionally update the OAuth App's **Homepage URL** to `https://<your-project>.vercel.app`.

### 3. Post-Deploy Live Smoke Checks
- `GET https://<your-project>.vercel.app/api/health` -> returns `200` with `"status": "ok"` and `"database": "connected"`
- Sign in on `/login` (Email + GitHub OAuth) -> redirects to `/dashboard` (or `/onboarding` for new users)
- Visit a published `/u/[username]` -> portfolio renders cleanly, `GET /u/[username]/opengraph-image` returns a `1200x630` PNG card, and views/clicks increment on `/dashboard`
- Visit `/u/admin` or `/u/unknown-handle-check` -> returns HTTP `404` (`Portfolio not found`)

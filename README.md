# Folyn

[![CI](https://github.com/jeremycayabyab/folyn/actions/workflows/ci.yml/badge.svg)](https://github.com/jeremycayabyab/folyn/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-folyn.vercel.app-2563eb)](https://folyn.vercel.app)

**Build, preview, and publish your developer portfolio and printable resume in minutes.**

Folyn is a multi-tenant portfolio and resume platform built for developers and builders. Claim your personal `/u/[username]` link, organize your work in a private dashboard, switch between 4 layouts anytime without re-entering content, and publish when you're ready—hosted entirely on **$0/month** free-tier infrastructure (Vercel Hobby + Supabase Free Tier + GitHub Actions) with zero AI/LLM API dependencies.

**Live App:** https://folyn.vercel.app

---

## Features

- **Private Workspace & Safe Draft Previews:** Every portfolio starts private. Build and preview both your portfolio (`/dashboard/preview`) and printable resume (`/dashboard/preview/resume`) before publishing to `/u/[username]`.
- **4 Switchable Themes + Custom Branding:** Switch seamlessly between **Minimal**, **Bento**, **Terminal**, and **Split** themes with light/dark/system mode, custom accent colors, and configurable section visibility and order.
- **Complete Portfolio & Resume CMS:** Manage your profile, availability status, avatar, projects, experience (with highlight bullets), education, certifications, grouped skills, and social links with drag-free up/down reordering.
- **1-Click GitHub Repo Import:** Fetch public repositories from any GitHub username and import them straight into your projects list with automatic duplicate detection.
- **PDF & Auto-Generated Printable Resume:** Upload a PDF resume (or link an external one) *and* get a clean, ATS-friendly printable resume page at `/u/[username]/resume` built directly from your portfolio data.
- **Dynamic Social Preview Cards:** Automatically generates `1200×630` OpenGraph preview cards (`/u/[username]/opengraph-image`) reflecting your live name, headline, accent color, and theme (returns `404` for private drafts).
- **Privacy-Friendly Analytics:** Tracks page views, project/social/resume clicks, and top referrer hostnames without cookies, IPs, or personal visitor tracking.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + strict TypeScript
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui + `lucide-react`
- **Database & ORM:** Supabase PostgreSQL + Drizzle ORM + Zod validation
- **Auth & Storage:** Supabase Auth (GitHub OAuth & email/password) + Supabase Storage
- **Testing & CI:** Vitest (unit + in-memory PGlite Postgres integration tests), Playwright E2E smoke tests, GitHub Actions CI, and Vercel Cron (`/api/health`)

---

## Architecture & Engineering Highlights

```mermaid
flowchart TD
  Visitor["Visitor (/u/[username], /resume, /opengraph-image)"] --> Proxy["Next.js 16 Proxy (src/proxy.ts)"]
  Owner["Owner (/dashboard, /onboarding)"] --> Proxy

  Proxy -->|Public published routes| Queries["Portfolio Queries & ViewModel Mapper"]
  Proxy -->|Local JWT verify & route guard| AuthGuard["requireOwnedTenant()"]

  AuthGuard -->|Server-derived tenantId| Actions["Zod-Validated Server Actions"]
  Actions --> Repos["Drizzle ORM Repositories"]
  Queries --> Repos

  Repos -->|Transaction Pooler :6543| Pg[("Supabase PostgreSQL (8 Tables + RLS)")]
  Actions --> Bucket[("Supabase Storage (portfolio-assets)")]

  Queries -->|PortfolioViewModel| Renderer["ThemeRenderer.tsx"]
  Renderer --> Themes["Minimal · Bento · Terminal · Split"]
  Queries --> Resume["PrintableResume.tsx"]
  Queries --> OG["opengraph-image.tsx (next/og)"]
```

### Security
- **Server-Derived Tenant Isolation:** Every dashboard read and write calls `requireOwnedTenant()` on the server and scopes queries to the authenticated owner's `tenantId`—client-supplied IDs are never trusted.
- **Defense-in-Depth RLS:** PostgreSQL Row Level Security is enabled across all 8 tables (`tenants`, `projects`, `experiences`, `educations`, `certifications`, `skills`, `social_links`, `analytics_events`) and owner-prefixed Storage paths (`{auth.uid()}/...`), without requiring a service-role key.
- **Input & Upload Safety:** Every Server Action and API route validates input with Zod, restricts links to `https://`, `http://`, and `mailto:`, verifies uploaded images/PDFs via magic bytes, and cleans up orphaned Storage files on replace or delete.
- **Draft & Response Hardening:** Public routes enforce `is_published = true` (`404` for drafts/reserved slugs), analytics endpoints enforce origin/payload/bot/rate-limit guards, and responses ship standard security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

### Performance
- **Edge Caching & Instant Updates:** Public `/u/[username]` and `/u/[username]/resume` pages use 60-second Edge ISR with instant on-demand `revalidatePath()` invalidation on edits or unpublish; published OpenGraph cards return CDN `Cache-Control` headers.
- **Low-Latency Auth & Region Co-Location:** Vercel Functions are pinned to Singapore (`sin1`) to match Supabase `ap-southeast-1`, and session verification uses local asymmetric JWT checks (`auth.getClaims()` with automatic `getUser()` fallback).
- **Lean Database Access:** Dashboard Overview consolidates section counts and analytics into 3 lightweight queries, and item reordering skips unchanged rows inside transactions.

---

## Local Development

### Prerequisites
- Node.js `22+` (`24` recommended) and `pnpm`
- A free [Supabase](https://supabase.com) project (with SQL migrations from `src/db/migrations/` and Storage policies from `src/db/sql/storage-policies.sql` applied)

### 1. Clone & Install

```bash
git clone https://github.com/jeremycayabyab/folyn.git
cd folyn
pnpm install
pnpm exec playwright install chromium
```

### 2. Configure `.env.local`

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical app URL (`http://localhost:3000` locally, `https://folyn.vercel.app` in prod) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable / anon key |
| `DATABASE_URL` | Server secret | Supabase **Transaction Pooler** (`:6543`) URI for runtime Drizzle queries |
| `DIRECT_DATABASE_URL` | Server secret | Supabase **Session Pooler** (`:5432`) URI for `drizzle-kit` migrations only |

### 3. Migrate & Run

```bash
pnpm db:migrate
pnpm dev
```

Open `http://localhost:3000` (health probe at `http://localhost:3000/api/health`).

---

## Scripts & Verification

```bash
pnpm typecheck          # TypeScript check (tsc --noEmit)
pnpm lint               # ESLint check
pnpm test               # 140+ Vitest unit & offline PGlite integration tests (no live DB needed)
pnpm test:unit          # Unit tests only
pnpm test:integration   # Tenant-isolation & draft-safety integration tests
pnpm build              # Production Next.js build
pnpm test:e2e           # Playwright E2E smoke tests (isolated port 3100)
pnpm db:generate        # Generate Drizzle migrations from src/db/schema
pnpm db:migrate         # Apply migrations via DIRECT_DATABASE_URL
```

GitHub Actions (`.github/workflows/ci.yml`) runs `next typegen`, `typecheck`, `lint`, `test`, `build`, and `test:e2e` on every push and PR to `main`.

---

<details>
<summary><strong>Production Deployment Checklist (Vercel Hobby + Supabase Free Tier)</strong></summary>

### 1. Supabase Setup
1. Create a Supabase project and run `pnpm db:migrate` against `DIRECT_DATABASE_URL`.
2. Create a public Storage bucket named `portfolio-assets` (`2 MB` max file size, allowed types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and apply `src/db/sql/storage-policies.sql`.
3. Under **Authentication -> URL Configuration**, set **Site URL** to `https://<your-domain>` and add `https://<your-domain>/auth/callback` (plus `http://localhost:3000/auth/callback` for local dev).
4. *(Optional)* Connect a GitHub OAuth App pointing to `https://<your-project-ref>.supabase.co/auth/v1/callback`.

### 2. Vercel Hobby Setup
1. Import `jeremycayabyab/folyn` at [vercel.com/new](https://vercel.com/new) (Framework: Next.js, package manager: `pnpm`).
2. Add the 5 environment variables from `.env.example` (with `NEXT_PUBLIC_APP_URL` set to your live domain).
3. Match **Project Settings -> Functions -> Function Region** (`sin1` in `vercel.json`) to your Supabase database region for low latency.
4. Confirm `vercel.json` registers the `GET /api/health` cron (`0 0 */4 * *`) under **Project Settings -> Cron Jobs**.

### 3. Optional E2E Env Vars
- `PLAYWRIGHT_BASE_URL` — run Playwright against a live URL instead of the local test server.
- `E2E_PUBLIC_USERNAME` — enable `tests/e2e/public-portfolio.spec.ts` against a published handle.
- `E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` — enable `tests/e2e/authenticated-dashboard.spec.ts`.

</details>

# Architecture — Multi-Tenant Portfolio Engine (Developers & Builders)

## 1. System Overview

This application is a single Next.js (App Router) multi-tenant platform backed by Supabase (PostgreSQL, Auth, Storage) and Drizzle ORM, running strictly within **$0/month free-tier limits**. Developers and builders sign in, claim a unique `/u/[username]` slug, manage content in a private `/dashboard`, preview unpublished changes in `/dashboard/preview`, and publish a fast, server-rendered public portfolio.

```mermaid
flowchart LR
    Visitor["Public Visitor"] -->|GET /u/username| Resolver["Tenant Resolver (src/lib/tenancy/resolver.ts)"]
    Resolver --> PublicLoader["Public Loader (is_published = true ONLY)"]
    PublicLoader --> ViewModel["PortfolioViewModel Mapper"]
    ViewModel --> ThemeRenderer["ThemeRenderer (Minimal / Bento)"]

    Owner["Authenticated Owner"] -->|GET / POST /dashboard| AuthGuard["requireOwnedTenant() (session.user.id === tenant.user_id)"]
    AuthGuard --> Actions["Server Actions + Zod"]
    Actions --> Repo["Tenant-Scoped Repositories (tenantId required)"]
    Repo --> DB[("Supabase PostgreSQL + RLS")]
    PublicLoader --> DB

    Owner -->|GET /dashboard/preview| PreviewRoute["Private Draft Preview"]
    PreviewRoute --> AuthGuard
    PreviewRoute --> ViewModel

    Monitor["Health Check / Cron"] -->|GET /api/health| HealthRoute["SELECT 1 Probe"]
    HealthRoute --> DB
```

---

## 2. Project Folder Structure & Layer Responsibilities

```text
multi-tenant/
├── AGENTS.md                           # AI engineering rules, locked stack & verification commands
├── docs/
│   ├── ARCHITECTURE.md                 # System boundaries, tenancy, auth/RLS & ViewModel contract
│   ├── DATA_MODEL.md                   # ER diagram, table specs, indexes, RLS & migration rules
│   └── MILESTONES.md                   # Small vertical slices across Phases 1–3
├── .github/
│   └── workflows/
│       └── ci.yml                      # (Phase 3) typecheck, lint, Vitest, Playwright, build
├── public/                             # Static fallback assets
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Root layout + fonts + global styles
│   │   ├── globals.css                 # Tailwind + CSS custom properties (--portfolio-accent, etc.)
│   │   ├── (marketing)/
│   │   │   └── page.tsx                # Platform landing page
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx          # GitHub OAuth + Email/Password login
│   │   │   ├── signup/page.tsx         # Email/Password registration
│   │   │   └── auth/callback/route.ts  # Supabase OAuth / email confirmation callback
│   │   ├── onboarding/
│   │   │   └── page.tsx                # Claim unique /u/[username] slug (blocks reserved slugs)
│   │   ├── dashboard/
│   │   │   ├── layout.tsx              # Auth guard + sidebar + Draft/Published status banner
│   │   │   ├── page.tsx                # Overview (publish toggle, live URL, Phase 2 analytics summary)
│   │   │   ├── profile/page.tsx        # Profile info, avatar upload, theme selector, accent color
│   │   │   ├── projects/page.tsx       # Projects CRUD + reorder + Phase 2 GitHub repo import
│   │   │   ├── experiences/page.tsx    # Work experience timeline CRUD
│   │   │   ├── skills/page.tsx         # Categorized skills CRUD
│   │   │   ├── links/page.tsx          # Social links CRUD
│   │   │   ├── settings/page.tsx       # Publish toggle, section order/visibility, slug display
│   │   │   └── preview/page.tsx        # Private authenticated draft preview using ThemeRenderer
│   │   ├── u/
│   │   │   └── [username]/
│   │   │       ├── page.tsx            # Public portfolio (is_published = true ONLY; 404 otherwise)
│   │   │       ├── not-found.tsx       # Clean 404 page
│   │   │       └── opengraph-image.tsx # (Phase 2) Dynamic OG image via next/og
│   │   └── api/
│   │       ├── health/route.ts         # Lightweight SELECT 1 DB health probe
│   │       └── analytics/route.ts      # (Phase 2) Lightweight public view/click ingestion
│   │
│   ├── db/
│   │   ├── index.ts                    # Drizzle client (postgres.js, prepare: false)
│   │   ├── schema/
│   │   │   ├── index.ts                # Barrel export of tables & relations
│   │   │   ├── tenants.ts              # tenants table + SectionConfig JSON type
│   │   │   ├── projects.ts             # projects table
│   │   │   ├── experiences.ts          # experiences table
│   │   │   ├── skills.ts               # skills table
│   │   │   ├── social-links.ts         # social_links table
│   │   │   ├── analytics-events.ts     # analytics_events table
│   │   │   └── relations.ts            # Drizzle relational definitions
│   │   └── migrations/                 # Generated SQL migrations + defense-in-depth RLS SQL
│   │
│   ├── lib/
│   │   ├── tenancy/
│   │   │   ├── resolver.ts             # Isolated path -> username resolver (subdomain-ready)
│   │   │   ├── reserved-slugs.ts       # Central reserved-slug blocklist + regex rules
│   │   │   └── auth.ts                 # getSessionUser() & requireOwnedTenant() server guards
│   │   ├── supabase/
│   │   │   ├── client.ts               # Browser client (@supabase/ssr)
│   │   │   ├── server.ts               # Server Component / Server Action client
│   │   │   ├── middleware.ts           # Session refresh helper
│   │   │   └── storage.ts              # Validated avatar & project image upload helpers
│   │   ├── portfolio/
│   │   │   ├── view-model.ts           # Canonical PortfolioViewModel contract + pure mapper
│   │   │   ├── queries.ts              # Public (published-only) vs Owner (draft-safe) loaders
│   │   │   └── themes.ts               # Theme registry ('minimal' | 'bento') & metadata
│   │   ├── validation/                 # Zod schemas: slug, profile, project, experience, skill, social-link, analytics
│   │   ├── github/
│   │   │   └── client.ts               # (Phase 2) Public GitHub REST API repo importer
│   │   └── utils/
│   │       ├── cn.ts                   # Tailwind class merge helper
│   │       └── url.ts                  # Safe URL sanitizer (allows https/http/mailto only)
│   │
│   ├── server/
│   │   ├── repositories/               # Pure DB access; EVERY method requires server-derived tenantId
│   │   │   ├── tenants.repo.ts
│   │   │   ├── projects.repo.ts
│   │   │   ├── experiences.repo.ts
│   │   │   ├── skills.repo.ts
│   │   │   ├── social-links.repo.ts
│   │   │   └── analytics.repo.ts
│   │   └── actions/                    # Server Actions: Auth -> Zod -> Repo -> revalidatePath
│   │       ├── onboarding.actions.ts
│   │       ├── profile.actions.ts
│   │       ├── projects.actions.ts
│   │       ├── experiences.actions.ts
│   │       ├── skills.actions.ts
│   │       └── social-links.actions.ts
│   │
│   ├── components/
│   │   ├── ui/                         # shadcn/ui primitives
│   │   ├── dashboard/                  # Dashboard chrome, forms, preview controls
│   │   └── themes/
│   │       ├── ThemeRenderer.tsx       # Injects CSS accent variables & renders active theme
│   │       ├── minimal/MinimalTheme.tsx
│   │       └── bento/BentoTheme.tsx
│   │
│   └── middleware.ts                   # Supabase session refresh + /dashboard auth redirect (aligns with latest Next.js proxy/middleware convention on scaffold)
│
├── tests/
│   ├── unit/                           # Slug rules, URL safety, Zod schemas, ViewModel mapper
│   ├── integration/                    # Tenant isolation & draft-safety tests (Vitest)
│   └── e2e/                            # Core user flow smoke tests (Playwright)
├── drizzle.config.ts                   # Points to src/db/schema & DIRECT_DATABASE_URL
├── vercel.json                         # (Phase 3) Periodic /api/health cron
├── vitest.config.ts
├── playwright.config.ts
├── .env.example                        # Safe committed placeholder template
└── .env.local                          # Git-ignored local secrets
```

### Layer Dependency Rules
- `src/components/themes/*` -> imports ONLY `src/lib/portfolio/view-model.ts`, `src/components/ui/*`, and React/Tailwind. Never imports `src/db`, `src/lib/supabase`, or `src/server`.
- `src/server/actions/*` -> authenticates via `requireOwnedTenant()`, validates input with `src/lib/validation/*`, calls `src/server/repositories/*`, and calls `revalidatePath`.
- `src/server/repositories/*` -> pure Drizzle queries; every query/mutation explicitly filters by `eq(table.tenantId, tenantId)`.

---

## 3. Tenancy Resolution Design (Path Now, Subdomain-Ready)

Public URLs use `/u/[username]` to keep hosting at **$0/month** without wildcard DNS or paid custom-domain tiers. To make future subdomain routing (`username.domain.com`) non-invasive, tenant resolution is encapsulated behind a single interface in `src/lib/tenancy/resolver.ts`:

```ts
export type TenantResolutionSource = 'path' | 'subdomain';

export interface ResolvedTenantIdentifier {
  username: string;
  source: TenantResolutionSource;
}

export function resolveTenantFromPathParam(
  rawUsername: string,
): ResolvedTenantIdentifier | null {
  const normalized = rawUsername.trim().toLowerCase();
  if (!normalized) return null;
  return { username: normalized, source: 'path' };
}
```

When subdomain routing is added later, `src/middleware.ts` (or `src/proxy.ts` depending on the scaffolded Next.js version) extracts the subdomain host, rewrites to `/u/[username]`, and `resolver.ts` adds `resolveTenantFromHost(host)`—leaving repositories, ViewModels, and themes completely unchanged.

---

## 4. Authentication, Tenant Isolation & Defense-in-Depth RLS

1. **Primary Security Boundary (`requireOwnedTenant`):**
   - Drizzle connects to PostgreSQL over Supabase's pooler using the privileged `postgres` role, which bypasses Supabase Row Level Security by default.
   - Therefore, **server-side ownership checks are our primary security boundary**. Every dashboard Server Component and Server Action calls `requireOwnedTenant()`, which reads the authenticated Supabase session via `@supabase/ssr` (`supabase.auth.getUser()`), queries `tenants` where `user_id = sessionUser.id`, and passes that trusted `tenant.id` down to repositories.
   - Mutation queries (`UPDATE` / `DELETE`) always filter with `and(eq(table.id, itemId), eq(table.tenantId, tenant.id))` so a user can never mutate another tenant's row even if they guess a UUID.
2. **Defense-in-Depth Boundary (Supabase RLS):**
   - RLS is enabled on all 6 tables and on the `portfolio-assets` Storage bucket.
   - Even if someone calls Supabase's Data API with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, RLS guarantees public callers can only read `is_published = true` rows, and authenticated callers can only write to their own tenant rows and `{auth.uid()}/...` storage paths.
   - No `SUPABASE_SERVICE_ROLE_KEY` is required anywhere in normal application flows.
3. **Draft Safety:**
   - Public loader (`getPublicPortfolioByUsername`) strictly filters `and(eq(tenants.username, username), eq(tenants.isPublished, true))`. If no row matches, the page calls Next.js `notFound()` (HTTP 404).
   - Owner preview (`/dashboard/preview`) calls `requireOwnedTenant()` and loads the owner's portfolio regardless of `is_published`.

---

## 5. Canonical `PortfolioViewModel` & Theme Separation

All themes (`Minimal`, `Bento`) consume one typed ViewModel built by `src/lib/portfolio/view-model.ts`:

```ts
export interface PortfolioViewModel {
  username: string;
  isPublished: boolean;
  themeKey: 'minimal' | 'bento';
  accentColor: string;
  sectionOrder: Array<{
    key: 'projects' | 'experiences' | 'skills' | 'social_links';
    visible: boolean;
  }>;
  profile: {
    displayName: string;
    headline: string;
    bio: string;
    location: string;
    avatarUrl: string | null;
    resumeUrl: string | null;
    contactEmail: string | null;
  };
  projects: Array<{
    id: string;
    title: string;
    slug: string;
    summary: string;
    description: string;
    repoUrl: string | null;
    liveUrl: string | null;
    imageUrl: string | null;
    tags: string[]; // Tech stack, tools, or project tags
    isFeatured: boolean;
  }>;
  experiences: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    companyUrl: string | null;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
    description: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
    category: string;
    proficiency: 'core' | 'proficient' | 'familiar' | null;
  }>;
  socialLinks: Array<{
    id: string;
    platform: string;
    label: string;
    url: string;
  }>;
}
```

`ThemeRenderer.tsx` sets `--portfolio-accent: <accentColor>` on the root portfolio wrapper so CSS variables theme buttons, badges, and highlights uniformly across both `MinimalTheme` and `BentoTheme`.

---

## 6. Free-Tier Infrastructure, Connection Hygiene & Health Check

- **Pooler Separation:**
  - `DATABASE_URL` uses Supabase's **Transaction Pooler (port `6543`)** with `postgres(url, { prepare: false })` so Vercel serverless functions never exhaust Postgres connections.
  - `DIRECT_DATABASE_URL` uses Supabase's **Session Pooler (port `5432`)** exclusively for `drizzle-kit` migrations.
- **Health Endpoint (`GET /api/health`):**
  - Executes a read-only `SELECT 1` via Drizzle and returns `{ "status": "ok" }` (`200`) or `{ "status": "degraded" }` (`503`) without leaking internal details.
  - In Phase 3, `vercel.json` schedules a polite Vercel Cron call to `/api/health` (e.g., once every 4 days) to verify connectivity and prevent unnecessary Supabase free-tier inactivity pauses.
- **Database Portability:** Because repositories use standard PostgreSQL via Drizzle ORM rather than Supabase-specific query builders, the database can be moved to another Postgres host later simply by updating `DATABASE_URL` and running migrations.

---

## 7. Environment Variables Contract

Committed in `.env.example` (placeholders only) and stored locally in git-ignored `.env.local`:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Base URL (`http://localhost:3000` locally, Vercel URL in prod) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL for Auth & Storage |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable/anon key for `@supabase/ssr` |
| `DATABASE_URL` | Server-only | Supabase Transaction Pooler URI (port `6543`) for Drizzle runtime |
| `DIRECT_DATABASE_URL` | CLI/Migration-only | Supabase Session Pooler URI (port `5432`) for `drizzle-kit` |

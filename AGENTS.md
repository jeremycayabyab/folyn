# AGENTS.md — Multi-Tenant Portfolio Engine (Developers & Builders)

Engineering rules and guardrails for AI coding agents and contributors working in this repository.

## 1. Project & Constraints
- **Product:** Multi-tenant portfolio & resume platform built for developers and builders (`/u/[username]` public sites, `/dashboard` owner CMS, `/dashboard/preview` draft preview) — developer-first UX (optional GitHub repo import) backed by a universal data model.
- **No AI/LLM APIs:** The application itself must never call AI or LLM APIs.
- **Hard Budget ($0/month):** Free-tier services only (Supabase Free Tier + Vercel Hobby + GitHub OAuth/public REST API). Do not introduce paid SaaS dependencies.
- **Package Manager:** `pnpm` is locked. Never use `npm` or `yarn` to install packages or run scripts.
- **Milestone Discipline:** Follow `docs/MILESTONES.md` sequentially in small vertical slices. After completing each milestone, provide a brief plain-English summary of *what* was built and *why* it was designed that way, and update `docs/PROGRESS.md` so any new session or computer can resume seamlessly.

## 2. Locked Tech Stack
- **Framework:** Next.js (App Router) + strict TypeScript (`"strict": true`, `"noUncheckedIndexedAccess": true`).
- **UI & Styling:** Tailwind CSS + shadcn/ui (`src/components/ui`).
- **Backend Platform:** Supabase Free Tier (PostgreSQL, Auth via GitHub OAuth & Email/Password, Storage bucket `portfolio-assets`).
- **Data & Validation:** Drizzle ORM (`src/db`) + Zod (`src/lib/validation`).
- **Hosting & CI:** Vercel Hobby + GitHub Actions.
- **Testing:** Vitest (unit & tenant-isolation integration tests) + Playwright (E2E smoke tests).

## 3. Non-Negotiable Architecture & Security Rules
1. **Server-Derived Tenant Isolation:** Every dashboard read, write, and delete MUST call `requireOwnedTenant()` (`session.user.id === tenant.user_id`) on the server and pass the server-derived `tenantId` into `src/server/repositories/*`. NEVER trust a `tenantId` or `userId` sent from the client.
2. **Defense-in-Depth RLS:** Drizzle connects over Postgres poolers and bypasses Supabase RLS by default, making `requireOwnedTenant()` the primary security boundary. Still enable Supabase RLS on all 8 tables and on the `portfolio-assets` Storage bucket (`{auth.uid()}/...` prefix). Do NOT require `SUPABASE_SERVICE_ROLE_KEY` for normal app flows.
3. **Draft Safety:** Public `/u/[username]` routes MUST query `is_published = true` only and call `notFound()` (404) for drafts or unknown slugs. Authenticated draft previews live exclusively at `/dashboard/preview`.
4. **Reserved Slugs:** Validate all claimed usernames against the regex `^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$` (no consecutive `--`) and block system routes in `src/lib/tenancy/reserved-slugs.ts`.
5. **Pluggable Tenancy:** Isolate all tenant lookup logic inside `src/lib/tenancy/resolver.ts` so future subdomain routing (`username.domain.com`) requires no changes to repositories, ViewModels, or themes.
6. **Data vs. Presentation Separation:** All themes (`Minimal`, `Bento`, etc.) render purely from the canonical `PortfolioViewModel` via `src/components/themes/ThemeRenderer.tsx`. Theme components MUST NEVER import Drizzle, Supabase, or Server Actions.
7. **Input & URL Safety:** Validate every Server Action and API route payload with Zod (`no any`). Sanitize all user-supplied links to allow only `https://`, `http://`, and `mailto:` (block `javascript:` and `data:` schemes).
8. **Pooler & Environment Discipline:** Use `DATABASE_URL` (Supabase Transaction Pooler, port `6543`, `prepare: false`) for runtime queries and `DIRECT_DATABASE_URL` (Session Pooler, port `5432`) for Drizzle migrations. Never commit `.env.local`.
9. **User-Friendly Copy Only:** All user-facing UI text (headings, descriptions, helper copy, labels, placeholders, buttons, empty states, and error messages) MUST be written in plain, natural language for everyday users. NEVER expose internal implementation terms, stack names, or developer jargon in the UI (e.g., no `portfolio-assets`, `RLS`, `PostgreSQL`, `Supabase`, `Drizzle`, `PortfolioViewModel`, `tenant`, `slug`, `MIME types`, CSS variable names, or internal file paths).

## 4. Verification Commands (Active Starting Phase 1)
Run these checks before marking a milestone complete:
- `pnpm typecheck` — TypeScript check (`tsc --noEmit`)
- `pnpm lint` — ESLint check
- `pnpm test` — Vitest unit & tenant-isolation integration suite
- `pnpm test:e2e` — Playwright E2E smoke tests
- `pnpm build` — Production Next.js build verification
- `pnpm db:generate` — Generate Drizzle SQL migrations from `src/db/schema`
- `pnpm db:migrate` — Apply migrations via `DIRECT_DATABASE_URL`
- **Handoff & Env Hygiene:** Centralize all new or changed environment variables in `src/lib/env.ts`, add them to `.env.example`, and update fresh-machine setup steps in `docs/PROGRESS.md` Section 5 (enforced automatically by `tests/unit/env-sync.test.ts`).

## 5. Repo-Local Skills (`.agents/skills/`)
Proven workflows from `M1.2`, `M1.6`, and `M1.7` are codified as repo-local runbooks under `.agents/skills/`:
- `.agents/skills/add-tenant-section/SKILL.md` — Activate when adding or extending a tenant-scoped portfolio section (`Experiences`, `Skills`, `Social Links`, etc.).
- `.agents/skills/add-portfolio-theme/SKILL.md` — Activate when building or modifying a theme (`Bento`, etc.) under `src/components/themes/`.
- `.agents/skills/db-migration/SKILL.md` — Activate when changing `src/db/schema/*`, generating/applying Drizzle migrations, or updating RLS policies.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

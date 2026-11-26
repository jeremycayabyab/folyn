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
| **M1.2 — DB Schema & Supabase Clients** | **Next Up** | Install `@supabase/supabase-js`, `@supabase/ssr`, `drizzle-orm`, `postgres`, `drizzle-kit`; add 6-table schema, initial SQL migration + defense-in-depth RLS + Storage policies, and live `SELECT 1` in `/api/health`. |
| **Skill Extraction Checkpoint** | **Pending (After M1.6 + M1.7)** | Do **not** create `.agents/skills/` yet. Extract `add-tenant-section`, `add-portfolio-theme`, and `db-migration` only after Projects CRUD (`M1.6`) and Minimal theme (`M1.7`) are proven. |

---

## 3. Locked Architectural Decisions & Learned Gotchas
- **1:1 Tenancy:** `tenants.user_id` is unique (1 portfolio per user for MVP).
- **Theme Storage:** `tenants.theme_key` is `varchar(32)` validated via TypeScript union (`'minimal' | 'bento'`) + Zod (avoids Postgres `ENUM` migrations).
- **Universal Portfolio Fields:** `projects.tags` (`text[]`) is labeled *Tech Stack / Tags* in UI; `social_links.platform` supports `github`, `linkedin`, `x`, `dribbble`, `behance`, `instagram`, `youtube`, `devto`, `website`, `email`, and `custom`.
- **Tooling Version Pins:**
  - `typescript` is pinned to `<6.1.0` (`6.0.3`) because `typescript-eslint@8.x` (via `eslint-config-next@16.4.6`) does not yet support TypeScript 7.0.
  - `eslint` is pinned to `^9`.
- **Next.js 16 Convention Check:** When implementing `M1.3` route protection, verify whether Next.js 16.4 expects `src/proxy.ts` vs `src/middleware.ts` and align accordingly.

---

## 4. External Free-Tier Setup Checklist
- [x] Create Supabase Free Tier project `folyn` (Southeast Asia / Singapore; **Enable Data API: ON**, **Grant API access to new tables automatically: OFF**, **Enable RLS on new tables automatically: ON**).
- [x] Create git-ignored `.env.local` on work machine (never committed).
- [ ] Configure Supabase Auth URLs (`Site URL: http://localhost:3000`, Redirect URL: `http://localhost:3000/auth/callback`) — needed for `M1.3`.
- [ ] Create GitHub OAuth App & connect to Supabase Auth GitHub provider — needed for `M1.3`.
- [ ] Create Supabase Storage bucket `portfolio-assets` (Public, `2 MB` max, `image/jpeg, image/png, image/webp`) — needed for `M1.5`.

---

## 5. How to Resume on Your Personal Computer
1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/jeremycayabyab/folyn.git
   cd folyn
   pnpm install
   ```
   *(Requires Node 22/24 and `pnpm`.)*
2. Create `.env.local` from `.env.example` and paste your 4 values from the Supabase dashboard (`folyn` project):
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (**Connect -> Framework (Next.js) -> `.env.local`** or **Project Settings -> API Keys**)
   - `DATABASE_URL` (**Connect -> Direct -> Transaction pooler**, port `6543`)
   - `DIRECT_DATABASE_URL` (**Connect -> Direct -> Session pooler**, port `5432`)
3. Verify your local environment is healthy:
   ```bash
   pnpm typecheck && pnpm lint && pnpm test && pnpm build
   ```
4. Prompt your AI agent with:
   > Read `AGENTS.md`, `docs/PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, and `docs/MILESTONES.md`, then continue with the next milestone (`M1.2`).

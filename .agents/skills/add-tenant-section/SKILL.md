---
name: add-tenant-section
description: >-
  Use when adding or extending a tenant-scoped portfolio content section in
  Folyn (such as Experiences, Skills, Social Links, or Education) across Zod
  validation, Drizzle repositories, Server Actions, Dashboard CRUD UI,
  PortfolioViewModel loading, and unit tests.
---

# Add Tenant Section Runbook

Follow this proven Folyn pattern (established in M1.6 `Projects`) whenever building a new tenant-owned CMS section.

## Steps

1. **Verify Drizzle Schema (`src/db/schema/<entity>.ts`)**
   - Ensure the table defines `tenantId: uuid('tenant_id').notNull().references(() => tenants.id, { onDelete: 'cascade' })` and a leading `(tenantId, sortOrder)` index.
   - Export `<Entity>Row` (`$inferSelect`) and `New<Entity>Row` (`$inferInsert`).

2. **Create Zod Validation (`src/lib/validation/<entity>.ts`)**
   - Reference [project.ts](../../../src/lib/validation/project.ts).
   - Reuse `optionalHttpUrlSchema` from [common.ts](../../../src/lib/validation/common.ts) for optional HTTP/HTTPS URLs, or `sanitizeUrl(val, { allowMailto: true })` from [url.ts](../../../src/lib/utils/url.ts) when `mailto:` links are valid (e.g., social links).
   - Define `<entity>FormSchema`, `<entity>IdSchema` (`z.string().uuid()`), `reorder<Entity>Schema`, `<Entity>FieldName`, and `<Entity>ActionState`.

3. **Create Tenant-Scoped Repository (`src/server/repositories/<entities>.repo.ts`)**
   - Reference [projects.repo.ts](../../../src/server/repositories/projects.repo.ts).
   - **Invariant:** Every exported function MUST accept server-derived `tenantId: string` as its first argument and optional `db: Database = getDb()` as its last argument.
   - Scope every `SELECT`, `UPDATE`, and `DELETE` with `and(eq(table.id, itemId), eq(table.tenantId, tenantId))`.
   - For `reorder*`, swap adjacent items in memory and normalize `sortOrder` (`0..n-1`) inside `db.transaction`, filtering every `UPDATE` by both `id` and `tenantId`.

4. **Create Server Actions (`src/server/actions/<entities>.actions.ts`)**
   - Reference [projects.actions.ts](../../../src/server/actions/projects.actions.ts).
   - Start every action with `const { tenant } = await requireOwnedTenant({ nextPath: '/dashboard/<route>' });` — NEVER accept `tenantId` or `userId` from `FormData`.
   - Validate inputs with Zod, map field errors cleanly, call the repository with `tenant.id`, and revalidate `/dashboard`, `/dashboard/<route>`, `/dashboard/preview`, and `getPublicPortfolioPath(tenant.username)`.

5. **Build Dashboard UI & Activate Navigation**
   - `<Entity>Form.tsx` (`'use client'`): use React 19 `useActionState` with an async action wrapper (`formRef.current?.reset()` on create success; `onSuccess?.()` on edit success) instead of calling `setState` inside `useEffect`.
   - `<Entity>ItemCard.tsx` (`'use client'`): render Move Up/Down forms, inline Edit toggle, and two-click Delete confirmation.
   - `src/app/dashboard/<route>/page.tsx`: export `dynamic = 'force-dynamic'`, call `requireOwnedTenant()`, load items via `list*ByTenant(tenant.id)`, and render create form + ordered items.
   - Activate the route in [DashboardSidebar.tsx](../../../src/components/dashboard/DashboardSidebar.tsx).

6. **Wire `PortfolioViewModel` Loading & Theme Rendering**
   - Update [queries.ts](../../../src/lib/portfolio/queries.ts) to call the new repository's `list*ByTenant(tenant.id, db)` inside `loadTenantPortfolioData`.
   - Verify [view-model.ts](../../../src/lib/portfolio/view-model.ts) sanitizes all mapped URLs and [MinimalTheme.tsx](../../../src/components/themes/minimal/MinimalTheme.tsx) renders the section cleanly.

7. **Add Tests & Run Verification**
   - Create `tests/unit/<entity>.test.ts` testing Zod schemas, URL sanitization, and reorder schema validation.
   - Run:
     ```powershell
     pnpm next typegen; if ($LASTEXITCODE -eq 0) { pnpm typecheck }; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm test }; if ($LASTEXITCODE -eq 0) { pnpm build }
     ```

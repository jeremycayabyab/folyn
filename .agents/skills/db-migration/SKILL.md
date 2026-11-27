---
name: db-migration
description: >-
  Use when modifying Drizzle PostgreSQL tables, generating SQL migrations,
  applying migrations to Supabase, or adding Row Level Security policies in
  Folyn.
---

# Drizzle Database Migration & RLS Runbook

Follow this procedure (established in M1.2) for every schema change in Folyn.

## Steps

1. **Edit Schema (`src/db/schema/*`)**
   - Any tenant-owned table MUST include `tenantId` (`references(() => tenants.id, { onDelete: 'cascade' })`) and a leading `(tenantId, ...)` index.
   - Prefer `varchar` + TypeScript union + Zod validation over Postgres `ENUM` types so values can evolve without `ALTER TYPE` migrations.
   - Update [relations.ts](../../../src/db/schema/relations.ts) and [index.ts](../../../src/db/schema/index.ts), and export `<Entity>Row` / `New<Entity>Row`.

2. **Generate SQL Migration (`DIRECT_DATABASE_URL`)**
   - Run:
     ```powershell
     pnpm drizzle-kit generate --name=<short_snake_name>
     ```
   - Never edit an already-applied `.sql` file in `src/db/migrations/`; always generate a new incremental migration.

3. **Review Generated DDL**
   - Read the new file in `src/db/migrations/` and verify column types, nullability, defaults, foreign-key `ON DELETE CASCADE`, and indexes.

4. **Add Defense-in-Depth RLS for Any New Table**
   - If you added a new `public` table, generate a custom migration slot:
     ```powershell
     pnpm drizzle-kit generate --custom --name=<table_rls>
     ```
   - Add `ALTER TABLE "<table_name>" ENABLE ROW LEVEL SECURITY;` and idempotent `DROP POLICY IF EXISTS` + `CREATE POLICY` statements following [0001_rls_policies.sql](../../../src/db/migrations/0001_rls_policies.sql).
   - Keep `storage.objects` policies separate in [storage-policies.sql](../../../src/db/sql/storage-policies.sql) (owned by `supabase_storage_admin`; do NOT add a broad `SELECT` policy on public buckets).

5. **Apply & Verify Safely**
   - Apply migrations via Session Pooler (`DIRECT_DATABASE_URL`, port `5432`):
     ```powershell
     pnpm db:migrate
     ```
   - Verify Transaction Pooler (`DATABASE_URL`, port `6543`, `prepare: false`) connectivity and `relrowsecurity = true` on `pg_class` without printing secrets.
   - Update [schema.test.ts](../../../tests/unit/schema.test.ts) and run:
     ```powershell
     pnpm typecheck; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm test }; if ($LASTEXITCODE -eq 0) { pnpm build }
     ```

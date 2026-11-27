-- Defense-in-depth Supabase Row Level Security (RLS) policies for all 6 Folyn tables.
-- Drizzle queries run server-side using server-derived tenantId (`requireOwnedTenant()`),
-- while these policies protect against unauthorized direct Supabase Data API / PostgREST access.

ALTER TABLE "tenants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "experiences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "skills" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "social_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "analytics_events" ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- tenants: owner has full access; public can read published tenants only
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "tenants_owner_all" ON "tenants";
CREATE POLICY "tenants_owner_all" ON "tenants"
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "tenants_public_read_published" ON "tenants";
CREATE POLICY "tenants_public_read_published" ON "tenants"
  FOR SELECT
  USING (is_published = true);

-- ---------------------------------------------------------------------------
-- projects: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "projects_owner_all" ON "projects";
CREATE POLICY "projects_owner_all" ON "projects"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "projects".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "projects".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "projects_public_read_published" ON "projects";
CREATE POLICY "projects_public_read_published" ON "projects"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "projects".tenant_id AND t.is_published = true
    )
  );

-- ---------------------------------------------------------------------------
-- experiences: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "experiences_owner_all" ON "experiences";
CREATE POLICY "experiences_owner_all" ON "experiences"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "experiences".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "experiences".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "experiences_public_read_published" ON "experiences";
CREATE POLICY "experiences_public_read_published" ON "experiences"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "experiences".tenant_id AND t.is_published = true
    )
  );

-- ---------------------------------------------------------------------------
-- skills: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "skills_owner_all" ON "skills";
CREATE POLICY "skills_owner_all" ON "skills"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "skills".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "skills".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "skills_public_read_published" ON "skills";
CREATE POLICY "skills_public_read_published" ON "skills"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "skills".tenant_id AND t.is_published = true
    )
  );

-- ---------------------------------------------------------------------------
-- social_links: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "social_links_owner_all" ON "social_links";
CREATE POLICY "social_links_owner_all" ON "social_links"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "social_links".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "social_links".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "social_links_public_read_published" ON "social_links";
CREATE POLICY "social_links_public_read_published" ON "social_links"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "social_links".tenant_id AND t.is_published = true
    )
  );

-- ---------------------------------------------------------------------------
-- analytics_events: owner read only (ingestion runs server-side)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "analytics_owner_select" ON "analytics_events";
CREATE POLICY "analytics_owner_select" ON "analytics_events"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "analytics_events".tenant_id AND t.user_id = auth.uid()
    )
  );

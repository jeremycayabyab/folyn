-- Defense-in-depth Supabase Row Level Security (RLS) policies for `educations` and `certifications`.

ALTER TABLE "educations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "certifications" ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- educations: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "educations_owner_all" ON "educations";
CREATE POLICY "educations_owner_all" ON "educations"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "educations".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "educations".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "educations_public_read_published" ON "educations";
CREATE POLICY "educations_public_read_published" ON "educations"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "educations".tenant_id AND t.is_published = true
    )
  );

-- ---------------------------------------------------------------------------
-- certifications: owner CRUD via tenant ownership; public read if tenant published
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "certifications_owner_all" ON "certifications";
CREATE POLICY "certifications_owner_all" ON "certifications"
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "certifications".tenant_id AND t.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "certifications".tenant_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "certifications_public_read_published" ON "certifications";
CREATE POLICY "certifications_public_read_published" ON "certifications"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "tenants" t
      WHERE t.id = "certifications".tenant_id AND t.is_published = true
    )
  );

-- Defense-in-depth Storage RLS policies for the `portfolio-assets` bucket.
-- Run this in the Supabase SQL Editor after creating the `portfolio-assets` bucket (M1.5).
-- Kept separate from Drizzle migrations because `storage.objects` is owned by `supabase_storage_admin`.

-- Public buckets serve direct CDN object URLs (`getPublicUrl()`) without a broad SELECT policy.
-- Removing `portfolio_assets_public_read` prevents anonymous clients from listing files/UUIDs across tenants.
DROP POLICY IF EXISTS "portfolio_assets_public_read" ON storage.objects;

DROP POLICY IF EXISTS "portfolio_assets_owner_write" ON storage.objects;
CREATE POLICY "portfolio_assets_owner_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "portfolio_assets_owner_update" ON storage.objects;
CREATE POLICY "portfolio_assets_owner_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "portfolio_assets_owner_delete" ON storage.objects;
CREATE POLICY "portfolio_assets_owner_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

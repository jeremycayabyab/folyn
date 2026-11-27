import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicEnv } from '@/lib/env';

/**
 * Creates a Supabase client for Client Components.
 */
export function createSupabaseBrowserClient() {
  const { url, publishableKey } = getSupabasePublicEnv();
  return createBrowserClient(url, publishableKey);
}

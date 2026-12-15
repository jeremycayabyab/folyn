import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSiteUrl, getSupabasePublicEnv } from '@/lib/env';

/**
 * Creates a Supabase client for Server Components, Server Actions, and Route Handlers.
 * Enforces `httpOnly` session cookies since Folyn handles all auth strictly on the server.
 */
export async function createSupabaseServerClient() {
  const { url, publishableKey } = getSupabasePublicEnv();
  const isHttps = getSiteUrl().protocol === 'https:';
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: options?.sameSite ?? 'lax',
              secure: isHttps,
            });
          }
        } catch {
          // Called from a Server Component where mutating cookies is not allowed;
          // session refresh is handled by the request middleware.
        }
      },
    },
  });
}

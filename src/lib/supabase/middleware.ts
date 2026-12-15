import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSiteUrl, getSupabasePublicEnv } from '@/lib/env';
import { resolveVerifiedSessionUser } from '@/lib/supabase/session-user';

/**
 * Refreshes the Supabase auth session on incoming requests and syncs `httpOnly` cookies.
 */
export async function updateSupabaseSession(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const { url, publishableKey } = getSupabasePublicEnv();
  const isHttps = getSiteUrl().protocol === 'https:';

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({
          request,
        });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: options?.sameSite ?? 'lax',
            secure: isHttps,
          });
        }
      },
    },
  });

  const user = await resolveVerifiedSessionUser(supabase);

  return { supabase, response, user };
}

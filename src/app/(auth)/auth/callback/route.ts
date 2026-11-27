import { NextResponse, type NextRequest } from 'next/server';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Exchanges Supabase OAuth / email confirmation codes for a session cookie
 * and redirects safely to the validated destination path.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/dashboard');

  if (!code) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', origin),
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(
        new URL('/login?error=auth_callback_failed', origin),
      );
    }

    return NextResponse.redirect(new URL(nextPath, origin));
  } catch {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', origin),
    );
  }
}

import { NextResponse, type NextRequest } from 'next/server';
import { isAuthPath, isProtectedPath } from '@/lib/auth/redirect';
import { updateSupabaseSession } from '@/lib/supabase/middleware';

function hasPublicSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  );
}

export function hasSupabaseAuthCookie(
  request: Pick<NextRequest, 'cookies'>,
): boolean {
  return request.cookies.getAll().some((cookie) => cookie.name.startsWith('sb-'));
}

function redirectWithCookies(
  targetUrl: URL,
  sourceResponse: NextResponse,
): NextResponse {
  const redirectResponse = NextResponse.redirect(targetUrl);
  for (const cookie of sourceResponse.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }
  return redirectResponse;
}

/**
 * Next.js 16 Proxy: refreshes Supabase auth cookies and enforces route guards
 * for `/dashboard`, `/onboarding`, `/login`, and `/signup`.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/api/analytics' || pathname === '/api/health') {
    return NextResponse.next();
  }

  if (!hasPublicSupabaseEnv()) {
    if (isProtectedPath(pathname)) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  const requiresAuthCheck = isProtectedPath(pathname) || isAuthPath(pathname);
  if (!requiresAuthCheck && !hasSupabaseAuthCookie(request)) {
    return NextResponse.next();
  }

  const { response, user } = await updateSupabaseSession(request);

  if (isProtectedPath(pathname) && !user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return redirectWithCookies(loginUrl, response);
  }

  if (isAuthPath(pathname) && user) {
    return redirectWithCookies(new URL('/dashboard', request.url), response);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

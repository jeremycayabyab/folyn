import { NextRequest, NextResponse } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasSupabaseAuthCookie, proxy } from '@/proxy';
import { updateSupabaseSession } from '@/lib/supabase/middleware';

vi.mock('@/lib/supabase/middleware', () => ({
  updateSupabaseSession: vi.fn(),
}));

const mockedUpdateSession = vi.mocked(updateSupabaseSession);

describe('proxy auth cookie fast-path & guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'pk_test_123');
    mockedUpdateSession.mockResolvedValue({
      supabase: {} as never,
      response: NextResponse.next(),
      user: null,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('detects Supabase sb-* auth cookies cleanly', () => {
    const anonymousReq = new NextRequest('https://folyn.vercel.app/u/alice');
    expect(hasSupabaseAuthCookie(anonymousReq)).toBe(false);

    const signedInReq = new NextRequest('https://folyn.vercel.app/u/alice', {
      headers: {
        cookie: 'other=1; sb-proj-auth-token=xyz',
      },
    });
    expect(hasSupabaseAuthCookie(signedInReq)).toBe(true);
  });

  it('skips Supabase session refresh for anonymous public routes without sb-* cookies', async () => {
    const landingRes = await proxy(new NextRequest('https://folyn.vercel.app/'));
    const portfolioRes = await proxy(
      new NextRequest('https://folyn.vercel.app/u/alice'),
    );

    expect(landingRes.status).toBe(200);
    expect(portfolioRes.status).toBe(200);
    expect(mockedUpdateSession).not.toHaveBeenCalled();
  });

  it('refreshes Supabase session on public routes when an sb-* cookie is present', async () => {
    const req = new NextRequest('https://folyn.vercel.app/u/alice', {
      headers: {
        cookie: 'sb-proj-auth-token=xyz',
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(200);
    expect(mockedUpdateSession).toHaveBeenCalledTimes(1);
  });

  it('still enforces auth checks on protected routes even without cookies', async () => {
    const req = new NextRequest('https://folyn.vercel.app/dashboard');
    const res = await proxy(req);

    expect(mockedUpdateSession).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://folyn.vercel.app/login?next=%2Fdashboard',
    );
  });

  it('redirects authenticated visitors away from /login to /dashboard', async () => {
    mockedUpdateSession.mockResolvedValueOnce({
      supabase: {} as never,
      response: NextResponse.next(),
      user: { id: 'user-1' } as never,
    });

    const req = new NextRequest('https://folyn.vercel.app/login');
    const res = await proxy(req);

    expect(mockedUpdateSession).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://folyn.vercel.app/dashboard',
    );
  });
});

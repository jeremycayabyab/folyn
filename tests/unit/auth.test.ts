import { describe, expect, it, vi } from 'vitest';
import {
  isAuthPath,
  isProtectedPath,
  sanitizeNextPath,
} from '@/lib/auth/redirect';
import { resolveVerifiedSessionUser } from '@/lib/supabase/session-user';
import { loginSchema, signupSchema } from '@/lib/validation/auth';

describe('Auth redirect & path helpers', () => {
  it('allows safe relative paths including query strings', () => {
    expect(sanitizeNextPath('/dashboard')).toBe('/dashboard');
    expect(sanitizeNextPath('/dashboard/projects?tab=featured')).toBe(
      '/dashboard/projects?tab=featured',
    );
    expect(sanitizeNextPath(' /onboarding ')).toBe('/onboarding');
  });

  it('rejects open redirects and malformed next targets', () => {
    expect(sanitizeNextPath(undefined)).toBe('/dashboard');
    expect(sanitizeNextPath('')).toBe('/dashboard');
    expect(sanitizeNextPath('https://evil.com/phish')).toBe('/dashboard');
    expect(sanitizeNextPath('//evil.com')).toBe('/dashboard');
    expect(sanitizeNextPath('/\\evil.com')).toBe('/dashboard');
    expect(sanitizeNextPath('dashboard')).toBe('/dashboard');
    expect(sanitizeNextPath('/dashboard\nLocation: evil')).toBe('/dashboard');
  });

  it('identifies protected and auth routes accurately', () => {
    expect(isProtectedPath('/dashboard')).toBe(true);
    expect(isProtectedPath('/dashboard/projects')).toBe(true);
    expect(isProtectedPath('/onboarding')).toBe(true);
    expect(isProtectedPath('/u/alice')).toBe(false);
    expect(isProtectedPath('/')).toBe(false);

    expect(isAuthPath('/login')).toBe(true);
    expect(isAuthPath('/signup')).toBe(true);
    expect(isAuthPath('/dashboard')).toBe(false);
  });
});

describe('Auth validation schemas', () => {
  it('validates login payloads', () => {
    expect(
      loginSchema.safeParse({
        email: '  dev@example.com ',
        password: 'secret',
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: 'not-an-email',
        password: 'secret',
      }).success,
    ).toBe(false);

    expect(
      loginSchema.safeParse({
        email: 'dev@example.com',
        password: '',
      }).success,
    ).toBe(false);
  });

  it('enforces minimum password length and matching confirmation on signup', () => {
    expect(
      signupSchema.safeParse({
        email: 'dev@example.com',
        password: 'short',
        confirmPassword: 'short',
      }).success,
    ).toBe(false);

    const mismatch = signupSchema.safeParse({
      email: 'dev@example.com',
      password: 'strong-password-123',
      confirmPassword: 'different-password-123',
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.message).toBe('Passwords do not match.');
    }

    expect(
      signupSchema.safeParse({
        email: 'dev@example.com',
        password: 'strong-password-123',
        confirmPassword: 'strong-password-123',
      }).success,
    ).toBe(true);
  });
});

describe('resolveVerifiedSessionUser()', () => {
  it('uses verified JWT claims via getClaims() without calling getUser()', async () => {
    const getClaims = vi.fn().mockResolvedValue({
      data: {
        claims: {
          sub: 'user-123',
          email: 'ada@example.com',
          aud: 'authenticated',
          role: 'authenticated',
          user_metadata: { full_name: 'Ada Lovelace', user_name: 'adalovelace' },
          app_metadata: { provider: 'github' },
        },
      },
      error: null,
    });
    const getUser = vi.fn();

    const user = await resolveVerifiedSessionUser({
      auth: { getClaims, getUser },
    });

    expect(getClaims).toHaveBeenCalledTimes(1);
    expect(getUser).not.toHaveBeenCalled();
    expect(user).toMatchObject({
      id: 'user-123',
      email: 'ada@example.com',
      aud: 'authenticated',
      role: 'authenticated',
      user_metadata: { full_name: 'Ada Lovelace', user_name: 'adalovelace' },
      app_metadata: { provider: 'github' },
    });
  });

  it('returns null when getClaims() returns an error or missing subject', async () => {
    const errorResult = await resolveVerifiedSessionUser({
      auth: {
        getClaims: vi.fn().mockResolvedValue({
          data: null,
          error: new Error('Invalid JWT'),
        }),
        getUser: vi.fn(),
      },
    });
    expect(errorResult).toBeNull();

    const emptyResult = await resolveVerifiedSessionUser({
      auth: {
        getClaims: vi.fn().mockResolvedValue({
          data: { claims: {} },
          error: null,
        }),
        getUser: vi.fn(),
      },
    });
    expect(emptyResult).toBeNull();
  });

  it('falls back to getUser() when getClaims() is unavailable', async () => {
    const getUser = vi.fn().mockResolvedValue({
      data: {
        user: {
          id: 'legacy-user-1',
          email: 'legacy@example.com',
          aud: 'authenticated',
          app_metadata: {},
          user_metadata: {},
          created_at: '',
        },
      },
      error: null,
    });

    const user = await resolveVerifiedSessionUser({
      auth: { getUser },
    });

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(user?.id).toBe('legacy-user-1');
    expect(user?.email).toBe('legacy@example.com');
  });
});

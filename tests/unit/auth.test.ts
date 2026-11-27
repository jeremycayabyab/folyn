import { describe, expect, it } from 'vitest';
import {
  isAuthPath,
  isProtectedPath,
  sanitizeNextPath,
} from '@/lib/auth/redirect';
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

  it('enforces minimum password length on signup', () => {
    expect(
      signupSchema.safeParse({
        email: 'dev@example.com',
        password: 'short',
      }).success,
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        email: 'dev@example.com',
        password: 'strong-password-123',
      }).success,
    ).toBe(true);
  });
});

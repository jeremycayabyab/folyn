'use server';

import { redirect } from 'next/navigation';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { getSiteUrl } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  loginSchema,
  signupSchema,
  type AuthActionState,
} from '@/lib/validation/auth';

function toFriendlyAuthError(
  rawMessage: string | undefined,
  fallback: string,
): string {
  const lower = (rawMessage ?? '').toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent to your inbox before signing in.';
  }
  if (
    lower.includes('already registered') ||
    lower.includes('already been registered')
  ) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts right now. Please wait a moment and try again.';
  }
  if (lower.includes('password') && lower.includes('weak')) {
    return 'Please choose a stronger password with at least 8 characters.';
  }
  return fallback;
}

export async function signInWithEmailAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Invalid login credentials.',
    };
  }

  const rawNext = formData.get('next');
  const nextPath = sanitizeNextPath(
    typeof rawNext === 'string' ? rawNext : null,
    '/dashboard',
  );

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      error: toFriendlyAuthError(
        error.message,
        'Could not sign you in right now. Please check your details and try again.',
      ),
    };
  }

  redirect(nextPath);
}

export async function signUpWithEmailAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Invalid signup details.',
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl().origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return {
      error: toFriendlyAuthError(
        error.message,
        'Could not create your account right now. Please try again.',
      ),
    };
  }

  if (data.session) {
    redirect('/onboarding');
  }

  return {
    message:
      'Check your inbox for a confirmation link to finish creating your Folyn account.',
  };
}

export async function signInWithGitHubAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const rawNext = formData.get('next');
  const nextPath = sanitizeNextPath(
    typeof rawNext === 'string' ? rawNext : null,
    '/dashboard',
  );

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${getSiteUrl().origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
    },
  });

  if (error || !data.url) {
    return {
      error:
        'GitHub sign-in is temporarily unavailable. Please sign in with your email and password.',
    };
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/login');
}

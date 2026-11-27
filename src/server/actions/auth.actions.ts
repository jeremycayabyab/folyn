'use server';

import { redirect } from 'next/navigation';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  loginSchema,
  signupSchema,
  type AuthActionState,
} from '@/lib/validation/auth';

function getAppOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const origin = configured || 'http://localhost:3000';
  return origin.replace(/\/+$/, '');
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
    return { error: error.message };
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
      emailRedirectTo: `${getAppOrigin()}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return { error: error.message };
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
      redirectTo: `${getAppOrigin()}/auth/callback?next=${encodeURIComponent(nextPath)}`,
    },
  });

  if (error || !data.url) {
    return {
      error:
        error?.message ??
        'GitHub sign-in is not configured yet. Please use email and password or enable GitHub in Supabase.',
    };
  }

  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/login');
}

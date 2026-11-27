import { LoginForm } from '@/components/auth/LoginForm';
import { sanitizeNextPath } from '@/lib/auth/redirect';

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next, '/dashboard');
  const callbackError =
    params.error === 'auth_callback_failed'
      ? 'Could not verify your authentication session. Please try signing in again.'
      : undefined;

  return <LoginForm nextPath={nextPath} callbackError={callbackError} />;
}

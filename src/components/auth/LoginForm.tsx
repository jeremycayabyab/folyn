'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { GitHubIcon } from '@/components/auth/GitHubIcon';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AuthActionState } from '@/lib/validation/auth';
import {
  signInWithEmailAction,
  signInWithGitHubAction,
} from '@/server/actions/auth.actions';

interface LoginFormProps {
  nextPath: string;
  callbackError?: string;
}

const INITIAL_STATE: AuthActionState = {};

export function LoginForm({ nextPath, callbackError }: LoginFormProps) {
  const [emailState, emailAction, isEmailPending] = useActionState(
    signInWithEmailAction,
    INITIAL_STATE,
  );
  const [githubState, githubAction, isGitHubPending] = useActionState(
    signInWithGitHubAction,
    INITIAL_STATE,
  );

  const errorMessage = emailState.error ?? githubState.error ?? callbackError;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Sign in to Folyn</CardTitle>
        <CardDescription>
          Manage your portfolio, preview drafts, and publish updates.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        ) : null}

        <form action={githubAction}>
          <input type="hidden" name="next" value={nextPath} />
          <Button
            type="submit"
            variant="outline"
            className="w-full"
            disabled={isGitHubPending || isEmailPending}
          >
            {isGitHubPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <GitHubIcon className="size-4" />
            )}
            Continue with GitHub
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t" />
          <span className="mx-3 shrink-0 text-xs uppercase text-muted-foreground">
            or with email
          </span>
          <div className="flex-grow border-t" />
        </div>

        <form action={emailAction} className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div className="space-y-1.5">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-password">Password</Label>
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isEmailPending || isGitHubPending}
          >
            {isEmailPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Don&apos;t have an account?&nbsp;
        <Link href="/signup" className="font-medium text-foreground underline">
          Create one
        </Link>
      </CardFooter>
    </Card>
  );
}

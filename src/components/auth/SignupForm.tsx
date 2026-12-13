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
  signInWithGitHubAction,
  signUpWithEmailAction,
} from '@/server/actions/auth.actions';

const INITIAL_STATE: AuthActionState = {};

export function SignupForm() {
  const [emailState, emailAction, isEmailPending] = useActionState(
    signUpWithEmailAction,
    INITIAL_STATE,
  );
  const [githubState, githubAction, isGitHubPending] = useActionState(
    signInWithGitHubAction,
    INITIAL_STATE,
  );

  const errorMessage = emailState.error ?? githubState.error;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create your Folyn account</CardTitle>
        <CardDescription>
          Claim your personal link and start building your portfolio.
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

        {emailState.message ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {emailState.message}
          </div>
        ) : null}

        <form action={githubAction}>
          <input type="hidden" name="next" value="/onboarding" />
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
          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email</Label>
            <Input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-password">Password</Label>
            <PasswordInput
              id="signup-password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-confirm-password">Confirm password</Label>
            <PasswordInput
              id="signup-confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              minLength={8}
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
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already have an account?&nbsp;
        <Link href="/login" className="font-medium text-foreground underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}

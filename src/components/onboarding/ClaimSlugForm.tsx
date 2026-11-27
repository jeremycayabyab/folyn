'use client';

import { useActionState, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ClaimSlugActionState } from '@/lib/validation/slug';
import { claimUsernameAction } from '@/server/actions/onboarding.actions';

interface ClaimSlugFormProps {
  suggestedUsername: string;
  suggestedDisplayName: string;
}

const INITIAL_STATE: ClaimSlugActionState = {};

export function ClaimSlugForm({
  suggestedUsername,
  suggestedDisplayName,
}: ClaimSlugFormProps) {
  const [username, setUsername] = useState(suggestedUsername);
  const [state, formAction, isPending] = useActionState(
    claimUsernameAction,
    INITIAL_STATE,
  );

  const previewSlug = username.trim().toLowerCase() || 'your-handle';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Claim your portfolio URL</CardTitle>
        <CardDescription>
          Choose a unique handle for your public Folyn page. You can edit your
          profile and projects before publishing.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.error ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {state.error}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="onboarding-username">Username slug</Label>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 shrink-0 items-center rounded-md border bg-muted px-3 font-mono text-xs text-muted-foreground">
                /u/
              </span>
              <Input
                id="onboarding-username"
                name="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="jane-doe"
                autoComplete="username"
                minLength={3}
                maxLength={30}
                required
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Preview:{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                /u/{previewSlug}
              </code>{' '}
              — 3 to 30 characters, lowercase letters, numbers, and single
              hyphens.
            </p>
            {state.fieldErrors?.username ? (
              <p className="text-xs text-destructive">
                {state.fieldErrors.username}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="onboarding-display-name">
              Display name{' '}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <Input
              id="onboarding-display-name"
              name="displayName"
              defaultValue={suggestedDisplayName}
              placeholder="Jane Doe"
              maxLength={100}
            />
            {state.fieldErrors?.displayName ? (
              <p className="text-xs text-destructive">
                {state.fieldErrors.displayName}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Claiming handle...
              </>
            ) : (
              `Claim /u/${previewSlug}`
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

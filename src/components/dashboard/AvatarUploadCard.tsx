'use client';

import { useActionState, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SubmitButton } from '@/components/ui/submit-button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { validateImageFile } from '@/lib/utils/image-file';
import type { ProfileActionState } from '@/lib/validation/profile';
import {
  removeAvatarAction,
  uploadAvatarAction,
} from '@/server/actions/profile.actions';

interface AvatarUploadCardProps {
  avatarUrl: string | null;
  displayName: string;
  username: string;
}

const INITIAL_STATE: ProfileActionState = {};

export function AvatarUploadCard({
  avatarUrl,
  displayName,
  username,
}: AvatarUploadCardProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    uploadAvatarAction,
    INITIAL_STATE,
  );

  const initials = (displayName || username)
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const errorMessage = clientError ?? state.error;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setClientError(null);
      return;
    }

    const validation = validateImageFile({
      size: file.size,
      type: file.type,
    });
    if (!validation.ok) {
      setClientError(validation.error);
      event.target.value = '';
      return;
    }

    setClientError(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Profile Avatar</CardTitle>
        <CardDescription>
          Upload a JPEG, PNG, or WebP image (max 2 MB) stored in your isolated{' '}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            portfolio-assets
          </code>{' '}
          folder.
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

        {!clientError && state.success ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {state.success}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted font-mono text-lg font-semibold text-muted-foreground">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- Displays user-owned Supabase Storage or OAuth avatar URLs
              <img
                src={avatarUrl}
                alt={`${displayName || username} avatar`}
                className="size-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="flex-1 space-y-3">
            <form
              action={formAction}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="profile-avatar">Choose image</Label>
                <Input
                  id="profile-avatar"
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  required
                />
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || Boolean(clientError)}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="size-3.5" />
                    Upload
                  </>
                )}
              </Button>
            </form>

            {avatarUrl ? (
              <form action={removeAvatarAction}>
                <SubmitButton
                  variant="ghost"
                  size="sm"
                  pendingText="Removing..."
                >
                  <Trash2 className="size-3.5" />
                  Remove avatar
                </SubmitButton>
              </form>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

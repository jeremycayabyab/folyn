'use client';

import { useActionState, useState } from 'react';
import { Check, Loader2, Trash2, Upload } from 'lucide-react';
import { getInitials } from '@/components/themes/format';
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
import { SubmitButton } from '@/components/ui/submit-button';
import {
  AVATAR_PRESETS,
  AVATAR_PRESET_CATEGORIES,
  type AvatarPresetCategory,
} from '@/lib/portfolio/avatar-presets';
import { cn } from '@/lib/utils/cn';
import { validateImageFile } from '@/lib/utils/image-file';
import type { ProfileActionState } from '@/lib/validation/profile';
import {
  removeAvatarAction,
  selectAvatarPresetAction,
  uploadAvatarAction,
} from '@/server/actions/profile.actions';

interface AvatarUploadCardProps {
  avatarUrl: string | null;
  displayName: string;
  username: string;
  accentColor?: string;
}

const INITIAL_STATE: ProfileActionState = {};

function getInitialPresetCategory(
  avatarUrl: string | null,
): AvatarPresetCategory {
  if (avatarUrl) {
    const match = AVATAR_PRESETS.find((preset) => preset.path === avatarUrl);
    if (match) {
      return match.category;
    }
  }
  return 'characters';
}

export function AvatarUploadCard({
  avatarUrl,
  displayName,
  username,
  accentColor = '#2563eb',
}: AvatarUploadCardProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [activeCategory, setActiveCategory] = useState<AvatarPresetCategory>(
    () => getInitialPresetCategory(avatarUrl),
  );

  const [uploadState, uploadAction, isUploading] = useActionState<
    ProfileActionState,
    FormData
  >(async (prevState, formData) => {
    const result = await uploadAvatarAction(prevState, formData);
    if (result.success) {
      setConfirmRemove(false);
    }
    return result;
  }, INITIAL_STATE);

  const [presetState, presetAction, isSelectingPreset] = useActionState<
    ProfileActionState,
    FormData
  >(async (prevState, formData) => {
    const result = await selectAvatarPresetAction(prevState, formData);
    if (result.success) {
      setClientError(null);
      setConfirmRemove(false);
    }
    return result;
  }, INITIAL_STATE);

  const [removeState, removeAction, isRemoving] = useActionState<
    ProfileActionState,
    FormData
  >(async () => {
    const result = await removeAvatarAction();
    if (result.success) {
      setConfirmRemove(false);
    }
    return result;
  }, INITIAL_STATE);

  const initials = getInitials(displayName, username);
  const isBusy = isUploading || isSelectingPreset || isRemoving;

  const errorMessage =
    clientError ?? removeState.error ?? presetState.error ?? uploadState.error;
  const successMessage = !clientError
    ? (removeState.success ?? presetState.success ?? uploadState.success)
    : undefined;

  const visiblePresets = AVATAR_PRESETS.filter(
    (preset) => preset.category === activeCategory,
  );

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
          Upload your own JPG, PNG, or WebP photo (up to 2 MB), pick a built-in
          avatar below, or keep your accent initials badge.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {successMessage}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className={cn(
              'flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border font-mono text-lg font-semibold',
              avatarUrl ? 'bg-muted text-muted-foreground' : 'border-transparent text-white shadow-xs',
            )}
            style={
              avatarUrl
                ? undefined
                : {
                    background: `linear-gradient(135deg, ${accentColor}, color-mix(in srgb, ${accentColor} 68%, #ffffff))`,
                  }
            }
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- Displays user-owned Storage, OAuth, or built-in preset avatar URLs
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
              action={uploadAction}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="profile-avatar">Upload a photo</Label>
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
                disabled={isBusy || Boolean(clientError)}
              >
                {isUploading ? (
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
              confirmRemove ? (
                <div className="flex flex-wrap items-center gap-2">
                  <form action={removeAction}>
                    <SubmitButton
                      variant="destructive"
                      size="sm"
                      pendingText="Removing..."
                      disabled={isRemoving}
                    >
                      Confirm remove
                    </SubmitButton>
                  </form>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRemove(false)}
                    disabled={isRemoving}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmRemove(true)}
                  disabled={isBusy}
                >
                  <Trash2 className="size-3.5" />
                  Use initials instead
                </Button>
              )
            ) : null}
          </div>
        </div>

        {/* Built-in Avatar Presets */}
        <div className="space-y-3 border-t pt-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-muted-foreground">
              Or choose a built-in avatar
            </p>
            <div
              role="tablist"
              aria-label="Avatar preset categories"
              className="inline-flex self-start rounded-md border bg-muted/40 p-0.5"
            >
              {AVATAR_PRESET_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category.key)}
                    className={cn(
                      'rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isSelected
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            aria-label={`${activeCategory} avatar presets`}
            className="grid grid-cols-3 gap-2.5 sm:grid-cols-6"
          >
            {visiblePresets.map((preset) => {
              const isSelected = avatarUrl === preset.path;
              return (
                <form key={preset.id} action={presetAction}>
                  <input type="hidden" name="presetId" value={preset.id} />
                  <button
                    type="submit"
                    disabled={isBusy || isSelected}
                    aria-label={`Select ${preset.label} avatar`}
                    aria-pressed={isSelected}
                    className={cn(
                      'group relative flex w-full flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'hover:border-foreground/30 hover:bg-muted/40',
                      isBusy && 'opacity-70',
                    )}
                  >
                    <div className="relative size-12 overflow-hidden rounded-full border bg-muted shadow-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Static built-in SVG avatar preset */}
                      <img
                        src={preset.path}
                        alt={preset.label}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    </div>
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
                      >
                        <Check className="size-2.5" />
                      </span>
                    ) : null}
                    <span className="truncate text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                      {preset.label}
                    </span>
                  </button>
                </form>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

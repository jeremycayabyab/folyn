'use client';

import { useActionState, useRef, useState } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { SocialLinkRow, SocialPlatform } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  getDefaultSocialPlatformLabel,
  SOCIAL_PLATFORMS,
  type SocialLinkActionState,
} from '@/lib/validation/social-link';
import {
  createSocialLinkAction,
  updateSocialLinkAction,
} from '@/server/actions/social-links.actions';

interface SocialLinkFormProps {
  mode: 'create' | 'edit';
  initialLink?: SocialLinkRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: SocialLinkActionState = {};

const PLATFORM_URL_PLACEHOLDERS: Record<SocialPlatform, string> = {
  github: 'https://github.com/username',
  linkedin: 'https://linkedin.com/in/username',
  x: 'https://x.com/username',
  website: 'https://yourwebsite.com',
  email: 'mailto:you@example.com',
  dribbble: 'https://dribbble.com/username',
  behance: 'https://behance.net/username',
  youtube: 'https://youtube.com/@handle',
  devto: 'https://dev.to/username',
  instagram: 'https://instagram.com/username',
  custom: 'https://example.com',
};

export function SocialLinkForm({
  mode,
  initialLink,
  onCancel,
  onSuccess,
}: SocialLinkFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [platform, setPlatform] = useState<SocialPlatform>(
    initialLink?.platform ?? 'github',
  );

  const [state, formAction, isPending] = useActionState<
    SocialLinkActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createSocialLinkAction(prevState, formData)
        : await updateSocialLinkAction(prevState, formData);

    if (result.success) {
      if (mode === 'create') {
        formRef.current?.reset();
        setPlatform('github');
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const idPrefix = initialLink ? `link-${initialLink.id}` : 'new-link';
  const defaultLabel = getDefaultSocialPlatformLabel(platform);
  const isCustom = platform === 'custom';
  const initialCustomLabel =
    initialLink &&
    initialLink.platform !== 'custom' &&
    initialLink.label.trim().toLowerCase() ===
      getDefaultSocialPlatformLabel(initialLink.platform).toLowerCase()
      ? ''
      : (initialLink?.label ?? '');

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialLink ? (
        <input type="hidden" name="socialLinkId" value={initialLink.id} />
      ) : null}

      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
        >
          {state.success}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-platform`}>Platform</Label>
          <select
            id={`${idPrefix}-platform`}
            name="platform"
            value={platform}
            onChange={(event) =>
              setPlatform(event.target.value as SocialPlatform)
            }
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {SOCIAL_PLATFORMS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          {state.fieldErrors?.platform ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.platform}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-url`}>URL</Label>
          <Input
            id={`${idPrefix}-url`}
            name="url"
            defaultValue={initialLink?.url ?? ''}
            placeholder={PLATFORM_URL_PLACEHOLDERS[platform]}
            required
          />
          {state.fieldErrors?.url ? (
            <p className="text-xs text-destructive">{state.fieldErrors.url}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-label`}>
            {isCustom ? 'Label' : 'Custom Label (optional)'}
          </Label>
          <Input
            id={`${idPrefix}-label`}
            name="label"
            defaultValue={initialCustomLabel}
            placeholder={
              isCustom ? 'e.g. Blog, Portfolio' : `Defaults to ${defaultLabel}`
            }
            maxLength={80}
            required={isCustom}
          />
          {state.fieldErrors?.label ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.label}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            <X className="size-3.5" />
            Cancel
          </Button>
        ) : null}

        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              {mode === 'create' ? 'Adding...' : 'Saving...'}
            </>
          ) : mode === 'create' ? (
            <>
              <Plus className="size-3.5" />
              Add link
            </>
          ) : (
            <>
              <Save className="size-3.5" />
              Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

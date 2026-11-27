'use client';

import { useActionState, useRef } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { SocialLinkRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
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

export function SocialLinkForm({
  mode,
  initialLink,
  onCancel,
  onSuccess,
}: SocialLinkFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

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
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const idPrefix = initialLink ? `link-${initialLink.id}` : 'new-link';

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
            defaultValue={initialLink?.platform ?? 'github'}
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
          <Label htmlFor={`${idPrefix}-label`}>Display Label</Label>
          <Input
            id={`${idPrefix}-label`}
            name="label"
            defaultValue={initialLink?.label ?? ''}
            placeholder="GitHub"
            maxLength={80}
            required
          />
          {state.fieldErrors?.label ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.label}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-url`}>URL</Label>
          <Input
            id={`${idPrefix}-url`}
            name="url"
            defaultValue={initialLink?.url ?? ''}
            placeholder="https://github.com/username"
            required
          />
          {state.fieldErrors?.url ? (
            <p className="text-xs text-destructive">{state.fieldErrors.url}</p>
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

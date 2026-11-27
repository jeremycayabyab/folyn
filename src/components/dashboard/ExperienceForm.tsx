'use client';

import { useActionState, useRef, useState } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { ExperienceRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { ExperienceActionState } from '@/lib/validation/experience';
import {
  createExperienceAction,
  updateExperienceAction,
} from '@/server/actions/experiences.actions';

interface ExperienceFormProps {
  mode: 'create' | 'edit';
  initialExperience?: ExperienceRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: ExperienceActionState = {};

export function ExperienceForm({
  mode,
  initialExperience,
  onCancel,
  onSuccess,
}: ExperienceFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isCurrent, setIsCurrent] = useState(
    initialExperience?.isCurrent ?? false,
  );

  const [state, formAction, isPending] = useActionState<
    ExperienceActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createExperienceAction(prevState, formData)
        : await updateExperienceAction(prevState, formData);

    if (result.success) {
      if (mode === 'create') {
        formRef.current?.reset();
        setIsCurrent(false);
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const idPrefix = initialExperience
    ? `exp-${initialExperience.id}`
    : 'new-exp';

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialExperience ? (
        <input type="hidden" name="experienceId" value={initialExperience.id} />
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-role`}>Role / Title</Label>
          <Input
            id={`${idPrefix}-role`}
            name="role"
            defaultValue={initialExperience?.role ?? ''}
            placeholder="Full-Stack Software Engineer"
            maxLength={120}
            required
          />
          {state.fieldErrors?.role ? (
            <p className="text-xs text-destructive">{state.fieldErrors.role}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-company`}>Company / Organization</Label>
          <Input
            id={`${idPrefix}-company`}
            name="company"
            defaultValue={initialExperience?.company ?? ''}
            placeholder="Acme Labs"
            maxLength={120}
            required
          />
          {state.fieldErrors?.company ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.company}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-location`}>Location (optional)</Label>
          <Input
            id={`${idPrefix}-location`}
            name="location"
            defaultValue={initialExperience?.location ?? ''}
            placeholder="Remote · Manila, PH"
            maxLength={120}
          />
          {state.fieldErrors?.location ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.location}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-company-url`}>
            Company URL (optional)
          </Label>
          <Input
            id={`${idPrefix}-company-url`}
            name="companyUrl"
            type="url"
            defaultValue={initialExperience?.companyUrl ?? ''}
            placeholder="https://acme.example.com"
          />
          {state.fieldErrors?.companyUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.companyUrl}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-start-date`}>Start date</Label>
          <Input
            id={`${idPrefix}-start-date`}
            name="startDate"
            type="date"
            defaultValue={initialExperience?.startDate ?? ''}
            required
          />
          {state.fieldErrors?.startDate ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.startDate}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-end-date`}>End date</Label>
          <Input
            id={`${idPrefix}-end-date`}
            name="endDate"
            type="date"
            defaultValue={initialExperience?.endDate ?? ''}
            disabled={isCurrent}
          />
          {state.fieldErrors?.endDate ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.endDate}
            </p>
          ) : null}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isCurrent"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          className="size-4 rounded border-input accent-primary"
        />
        <span>I currently work here</span>
      </label>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-description`}>
          Highlights &amp; Impact (optional)
        </Label>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={initialExperience?.description ?? ''}
          placeholder="Built multi-tenant APIs, reduced build times by 40%, led TypeScript migration."
          maxLength={3000}
          rows={3}
        />
        {state.fieldErrors?.description ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.description}
          </p>
        ) : null}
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
              Add experience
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

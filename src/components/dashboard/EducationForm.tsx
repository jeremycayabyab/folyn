'use client';

import { useActionState, useRef, useState } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { EducationRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { EducationActionState } from '@/lib/validation/education';
import {
  createEducationAction,
  updateEducationAction,
} from '@/server/actions/educations.actions';

interface EducationFormProps {
  mode: 'create' | 'edit';
  initialEducation?: EducationRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: EducationActionState = {};

export function EducationForm({
  mode,
  initialEducation,
  onCancel,
  onSuccess,
}: EducationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isCurrent, setIsCurrent] = useState(
    initialEducation?.isCurrent ?? false,
  );

  const [state, formAction, isPending] = useActionState<
    EducationActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createEducationAction(prevState, formData)
        : await updateEducationAction(prevState, formData);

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

  const idPrefix = initialEducation
    ? `edu-${initialEducation.id}`
    : 'new-edu';

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialEducation ? (
        <input type="hidden" name="educationId" value={initialEducation.id} />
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
          <Label htmlFor={`${idPrefix}-institution`}>
            Institution / School
          </Label>
          <Input
            id={`${idPrefix}-institution`}
            name="institution"
            defaultValue={initialEducation?.institution ?? ''}
            placeholder="University of California, Berkeley"
            maxLength={140}
            required
          />
          {state.fieldErrors?.institution ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.institution}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-degree`}>Degree / Program</Label>
          <Input
            id={`${idPrefix}-degree`}
            name="degree"
            defaultValue={initialEducation?.degree ?? ''}
            placeholder="B.S. in Computer Science"
            maxLength={140}
            required
          />
          {state.fieldErrors?.degree ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.degree}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-field-of-study`}>
            Field of study (optional)
          </Label>
          <Input
            id={`${idPrefix}-field-of-study`}
            name="fieldOfStudy"
            defaultValue={initialEducation?.fieldOfStudy ?? ''}
            placeholder="Distributed Systems & AI"
            maxLength={120}
          />
          {state.fieldErrors?.fieldOfStudy ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.fieldOfStudy}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-gpa`}>
            GPA or Honors (optional)
          </Label>
          <Input
            id={`${idPrefix}-gpa`}
            name="gpaOrHonors"
            defaultValue={initialEducation?.gpaOrHonors ?? ''}
            placeholder="3.9/4.0 · Magna Cum Laude"
            maxLength={80}
          />
          {state.fieldErrors?.gpaOrHonors ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.gpaOrHonors}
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
            defaultValue={initialEducation?.location ?? ''}
            placeholder="Berkeley, CA"
            maxLength={120}
          />
          {state.fieldErrors?.location ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.location}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-institution-url`}>
            Institution URL (optional)
          </Label>
          <Input
            id={`${idPrefix}-institution-url`}
            name="institutionUrl"
            type="url"
            defaultValue={initialEducation?.institutionUrl ?? ''}
            placeholder="https://berkeley.edu"
          />
          {state.fieldErrors?.institutionUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.institutionUrl}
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
            defaultValue={initialEducation?.startDate ?? ''}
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
            defaultValue={initialEducation?.endDate ?? ''}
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
        <span>I currently study here</span>
      </label>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-description`}>
          Coursework &amp; Activities (optional)
        </Label>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={initialEducation?.description ?? ''}
          placeholder="Relevant coursework, research groups, or student organizations."
          maxLength={2000}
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
              Add education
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

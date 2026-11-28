'use client';

import { useActionState, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, X } from 'lucide-react';
import type { ExperienceRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  MAX_EXPERIENCE_HIGHLIGHT_LENGTH,
  MAX_EXPERIENCE_HIGHLIGHTS,
  type ExperienceActionState,
} from '@/lib/validation/experience';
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

interface BulletItem {
  id: string;
  text: string;
}

const INITIAL_STATE: ExperienceActionState = {};

function createInitialBullets(initialHighlights?: string[]): BulletItem[] {
  if (initialHighlights && initialHighlights.length > 0) {
    return initialHighlights.map((text, idx) => ({
      id: `init-${idx}`,
      text,
    }));
  }
  return [{ id: 'init-0', text: '' }];
}

export function ExperienceForm({
  mode,
  initialExperience,
  onCancel,
  onSuccess,
}: ExperienceFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const nextBulletSeqRef = useRef(100);
  const [isCurrent, setIsCurrent] = useState(
    initialExperience?.isCurrent ?? false,
  );
  const [bullets, setBullets] = useState<BulletItem[]>(() =>
    createInitialBullets(initialExperience?.highlights),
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
        nextBulletSeqRef.current += 1;
        setBullets([{ id: `bullet-${nextBulletSeqRef.current}`, text: '' }]);
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  function addBullet() {
    if (bullets.length >= MAX_EXPERIENCE_HIGHLIGHTS) return;
    nextBulletSeqRef.current += 1;
    const id = `bullet-${nextBulletSeqRef.current}`;
    setBullets((prev) => [...prev, { id, text: '' }]);
  }

  function updateBullet(id: string, text: string) {
    setBullets((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text } : item)),
    );
  }

  function moveBullet(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= bullets.length) return;
    setBullets((prev) => {
      const next = [...prev];
      const current = next[index];
      const target = next[targetIdx];
      if (!current || !target) return prev;
      next[index] = target;
      next[targetIdx] = current;
      return next;
    });
  }

  function removeBullet(id: string) {
    setBullets((prev) => {
      if (prev.length <= 1) {
        return prev.map((item) => (item.id === id ? { ...item, text: '' } : item));
      }
      return prev.filter((item) => item.id !== id);
    });
  }

  const nonEmptyCount = bullets.filter((item) => item.text.trim().length > 0).length;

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
        <Label htmlFor={`${idPrefix}-description`}>Summary (optional)</Label>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={initialExperience?.description ?? ''}
          placeholder="Brief overview of your team, scope, or primary focus."
          maxLength={3000}
          rows={2}
        />
        {state.fieldErrors?.description ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <Label>Key Highlights (Bullets)</Label>
            <p className="text-xs text-muted-foreground">
              Add concise, impact-focused bullet points shown under this role.
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {nonEmptyCount}/{MAX_EXPERIENCE_HIGHLIGHTS}
          </span>
        </div>

        <div className="space-y-2">
          {bullets.map((bullet, index) => (
            <div key={bullet.id} className="flex items-center gap-1.5">
              <Input
                name="highlights"
                value={bullet.text}
                onChange={(event) => updateBullet(bullet.id, event.target.value)}
                placeholder="Shipped multi-tenant API reducing latency by 40%"
                maxLength={MAX_EXPERIENCE_HIGHLIGHT_LENGTH}
                aria-label={`Highlight ${index + 1}`}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === 0}
                onClick={() => moveBullet(index, -1)}
                aria-label={`Move highlight ${index + 1} up`}
                title="Move up"
              >
                <ArrowUp className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === bullets.length - 1}
                onClick={() => moveBullet(index, 1)}
                aria-label={`Move highlight ${index + 1} down`}
                title="Move down"
              >
                <ArrowDown className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeBullet(bullet.id)}
                aria-label={`Remove highlight ${index + 1}`}
                title="Remove bullet"
              >
                <X className="size-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addBullet}
            disabled={bullets.length >= MAX_EXPERIENCE_HIGHLIGHTS}
          >
            <Plus className="size-3.5" />
            Add bullet
          </Button>
          {state.fieldErrors?.highlights ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.highlights}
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

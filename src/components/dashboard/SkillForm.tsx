'use client';

import { useActionState, useRef } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { SkillRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  SKILL_PROFICIENCIES,
  type SkillActionState,
} from '@/lib/validation/skill';
import {
  createSkillAction,
  updateSkillAction,
} from '@/server/actions/skills.actions';

interface SkillFormProps {
  mode: 'create' | 'edit';
  initialSkill?: SkillRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: SkillActionState = {};
const CATEGORY_SUGGESTIONS = [
  'Frontend',
  'Backend',
  'Database',
  'DevOps',
  'Design',
  'Tools',
  'General',
] as const;

export function SkillForm({
  mode,
  initialSkill,
  onCancel,
  onSuccess,
}: SkillFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState<
    SkillActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createSkillAction(prevState, formData)
        : await updateSkillAction(prevState, formData);

    if (result.success) {
      if (mode === 'create') {
        formRef.current?.reset();
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const idPrefix = initialSkill ? `skill-${initialSkill.id}` : 'new-skill';
  const datalistId = `${idPrefix}-categories`;

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialSkill ? (
        <input type="hidden" name="skillId" value={initialSkill.id} />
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
          <Label htmlFor={`${idPrefix}-name`}>Skill</Label>
          <Input
            id={`${idPrefix}-name`}
            name="name"
            defaultValue={initialSkill?.name ?? ''}
            placeholder="TypeScript"
            maxLength={60}
            required
          />
          {state.fieldErrors?.name ? (
            <p className="text-xs text-destructive">{state.fieldErrors.name}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-category`}>Category</Label>
          <Input
            id={`${idPrefix}-category`}
            name="category"
            list={datalistId}
            defaultValue={initialSkill?.category ?? 'General'}
            placeholder="Frontend"
            maxLength={60}
          />
          <datalist id={datalistId}>
            {CATEGORY_SUGGESTIONS.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          {state.fieldErrors?.category ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.category}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-proficiency`}>
            Proficiency (optional)
          </Label>
          <select
            id={`${idPrefix}-proficiency`}
            name="proficiency"
            defaultValue={initialSkill?.proficiency ?? ''}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <option value="">Not specified</option>
            {SKILL_PROFICIENCIES.map((level) => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>
          {state.fieldErrors?.proficiency ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.proficiency}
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
              Add skill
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

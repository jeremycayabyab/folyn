'use client';

import { useActionState, useRef, useState } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { ProjectRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { validateImageFile } from '@/lib/utils/image-file';
import type { ProjectActionState } from '@/lib/validation/project';
import {
  createProjectAction,
  updateProjectAction,
} from '@/server/actions/projects.actions';

interface ProjectFormProps {
  mode: 'create' | 'edit';
  initialProject?: ProjectRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: ProjectActionState = {};

export function ProjectForm({
  mode,
  initialProject,
  onCancel,
  onSuccess,
}: ProjectFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [clientImageError, setClientImageError] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const [state, formAction, isPending] = useActionState<
    ProjectActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createProjectAction(prevState, formData)
        : await updateProjectAction(prevState, formData);

    if (result.success) {
      if (mode === 'create') {
        formRef.current?.reset();
        setClientImageError(null);
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const errorMessage = clientImageError ?? state.error;

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setClientImageError(null);
      return;
    }

    const validation = validateImageFile({
      size: file.size,
      type: file.type,
    });
    if (!validation.ok) {
      setClientImageError(validation.error);
      event.target.value = '';
      return;
    }

    setRemoveImage(false);
    setClientImageError(null);
  }

  const idPrefix = initialProject ? `project-${initialProject.id}` : 'new-project';

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialProject ? (
        <input type="hidden" name="projectId" value={initialProject.id} />
      ) : null}
      {removeImage ? <input type="hidden" name="removeImage" value="true" /> : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      {!clientImageError && state.success ? (
        <div
          role="status"
          className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
        >
          {state.success}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-title`}>Title</Label>
          <Input
            id={`${idPrefix}-title`}
            name="title"
            defaultValue={initialProject?.title ?? ''}
            placeholder="My Portfolio Website"
            maxLength={120}
            required
          />
          {state.fieldErrors?.title ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-tags`}>Tech Stack / Tags</Label>
          <Input
            id={`${idPrefix}-tags`}
            name="tags"
            defaultValue={initialProject?.tags.join(', ') ?? ''}
            placeholder="Next.js, TypeScript, Drizzle, PostgreSQL"
          />
          <p className="text-xs text-muted-foreground">
            Comma-separated (up to 15 tags).
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-summary`}>Summary</Label>
        <Input
          id={`${idPrefix}-summary`}
          name="summary"
          defaultValue={initialProject?.summary ?? ''}
          placeholder="One-line overview shown on your portfolio cards"
          maxLength={280}
        />
        {state.fieldErrors?.summary ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.summary}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-description`}>Description</Label>
        <Textarea
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={initialProject?.description ?? ''}
          placeholder="What problem it solves, architecture choices, and your impact."
          maxLength={5000}
          rows={3}
        />
        {state.fieldErrors?.description ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-live-url`}>Live URL (optional)</Label>
          <Input
            id={`${idPrefix}-live-url`}
            name="liveUrl"
            type="url"
            defaultValue={initialProject?.liveUrl ?? ''}
            placeholder="https://folyn.vercel.app"
          />
          {state.fieldErrors?.liveUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.liveUrl}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-repo-url`}>
            Source / Repo URL (optional)
          </Label>
          <Input
            id={`${idPrefix}-repo-url`}
            name="repoUrl"
            type="url"
            defaultValue={initialProject?.repoUrl ?? ''}
            placeholder="https://github.com/username/project"
          />
          {state.fieldErrors?.repoUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.repoUrl}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-image-file`}>
            Upload thumbnail (JPG, PNG, or WebP, up to 2 MB)
          </Label>
          <Input
            id={`${idPrefix}-image-file`}
            name="imageFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-image-url`}>
            Or thumbnail URL (optional)
          </Label>
          <Input
            id={`${idPrefix}-image-url`}
            name="imageUrl"
            type="url"
            defaultValue={initialProject?.imageUrl ?? ''}
            placeholder="https://example.com/preview.png"
            disabled={removeImage}
          />
          {state.fieldErrors?.imageUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.imageUrl}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isFeatured"
              defaultChecked={initialProject?.isFeatured ?? false}
              className="size-4 rounded border-input accent-primary"
            />
            <span>Feature this project</span>
          </label>

          {mode === 'edit' && initialProject?.imageUrl ? (
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={removeImage}
                onChange={(event) => setRemoveImage(event.target.checked)}
                className="size-4 rounded border-input accent-primary"
              />
              <span>Remove current image</span>
            </label>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {onCancel ? (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              <X className="size-3.5" />
              Cancel
            </Button>
          ) : null}

          <Button
            type="submit"
            size="sm"
            disabled={isPending || Boolean(clientImageError)}
          >
            {isPending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                {mode === 'create' ? 'Adding...' : 'Saving...'}
              </>
            ) : mode === 'create' ? (
              <>
                <Plus className="size-3.5" />
                Add project
              </>
            ) : (
              <>
                <Save className="size-3.5" />
                Save changes
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

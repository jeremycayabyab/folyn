'use server';

import { revalidatePath } from 'next/cache';
import { uploadOwnedAsset } from '@/lib/supabase/storage';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';
import {
  projectFormSchema,
  projectIdSchema,
  reorderProjectSchema,
  type ProjectActionState,
  type ProjectFieldName,
  type ProjectFormInput,
} from '@/lib/validation/project';
import {
  createProject,
  deleteProject,
  reorderProject,
  toggleProjectFeatured,
  updateProject,
} from '@/server/repositories/projects.repo';

function revalidateProjectPaths(username: string): void {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/projects');
  revalidatePath('/dashboard/preview');
  revalidatePath(getPublicPortfolioPath(username));
}

function getFormString(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === 'string' ? raw : '';
}

const PROJECT_FIELDS: ReadonlySet<string> = new Set<ProjectFieldName>([
  'title',
  'summary',
  'description',
  'repoUrl',
  'liveUrl',
  'imageUrl',
  'tags',
]);

function parseProjectFormData(
  formData: FormData,
):
  | { ok: true; data: ProjectFormInput }
  | { ok: false; state: ProjectActionState } {
  const parsed = projectFormSchema.safeParse({
    title: getFormString(formData, 'title'),
    summary: getFormString(formData, 'summary'),
    description: getFormString(formData, 'description'),
    repoUrl: getFormString(formData, 'repoUrl'),
    liveUrl: getFormString(formData, 'liveUrl'),
    imageUrl: getFormString(formData, 'imageUrl'),
    tags: getFormString(formData, 'tags'),
    isFeatured: formData.get('isFeatured') === 'on',
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<ProjectActionState['fieldErrors']> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === 'string' && PROJECT_FIELDS.has(key)) {
        const field = key as ProjectFieldName;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
    }

    return {
      ok: false,
      state: {
        error: parsed.error.issues[0]?.message ?? 'Please check project fields.',
        fieldErrors,
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createProjectAction(
  _prevState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });

  const parsed = parseProjectFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  let imageUrl = parsed.data.imageUrl;
  const imageFile = formData.get('imageFile');
  if (imageFile instanceof File && imageFile.size > 0) {
    const upload = await uploadOwnedAsset({
      userId: user.id,
      folder: 'projects',
      file: imageFile,
    });
    if (!upload.ok) {
      return { error: upload.error };
    }
    imageUrl = upload.publicUrl;
  }

  await createProject(tenant.id, {
    ...parsed.data,
    imageUrl,
  });

  revalidateProjectPaths(tenant.username);
  return { success: 'Project added.' };
}

export async function updateProjectAction(
  _prevState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });

  const idResult = projectIdSchema.safeParse(getFormString(formData, 'projectId'));
  if (!idResult.success) {
    return { error: 'Invalid project identifier.' };
  }

  const parsed = parseProjectFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  let imageUrl =
    formData.get('removeImage') === 'true' ? null : parsed.data.imageUrl;

  const imageFile = formData.get('imageFile');
  if (imageFile instanceof File && imageFile.size > 0) {
    const upload = await uploadOwnedAsset({
      userId: user.id,
      folder: 'projects',
      file: imageFile,
    });
    if (!upload.ok) {
      return { error: upload.error };
    }
    imageUrl = upload.publicUrl;
  }

  const updated = await updateProject(tenant.id, idResult.data, {
    ...parsed.data,
    imageUrl,
  });

  if (!updated) {
    return { error: 'Project not found for your account.' };
  }

  revalidateProjectPaths(tenant.username);
  return { success: 'Project saved.' };
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });

  const idResult = projectIdSchema.safeParse(getFormString(formData, 'projectId'));
  if (!idResult.success) {
    return;
  }

  await deleteProject(tenant.id, idResult.data);
  revalidateProjectPaths(tenant.username);
}

export async function toggleProjectFeaturedAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });

  const idResult = projectIdSchema.safeParse(getFormString(formData, 'projectId'));
  if (!idResult.success) {
    return;
  }

  const nextFeatured = formData.get('isFeatured') === 'true';
  await toggleProjectFeatured(tenant.id, idResult.data, nextFeatured);
  revalidateProjectPaths(tenant.username);
}

export async function reorderProjectAction(formData: FormData): Promise<void> {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });

  const parsed = reorderProjectSchema.safeParse({
    projectId: getFormString(formData, 'projectId'),
    direction: getFormString(formData, 'direction'),
  });

  if (!parsed.success) {
    return;
  }

  await reorderProject(tenant.id, parsed.data.projectId, parsed.data.direction);
  revalidateProjectPaths(tenant.username);
}

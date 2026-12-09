'use server';

import { revalidatePath } from 'next/cache';
import { getAvatarPresetById } from '@/lib/portfolio/avatar-presets';
import { getThemeName } from '@/lib/portfolio/themes';
import {
  deleteOwnedAssetByPublicUrl,
  uploadOwnedAsset,
  uploadOwnedResume,
} from '@/lib/supabase/storage';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  getPublicPortfolioPath,
  getPublicResumePath,
} from '@/lib/tenancy/resolver';
import {
  selectAvatarPresetSchema,
  togglePublishSchema,
  updateProfileSchema,
  updateResumeUrlSchema,
  updateThemeSchema,
  type ProfileActionState,
  type ProfileFieldName,
  type PublishActionState,
  type ResumeActionState,
  type ThemeActionState,
} from '@/lib/validation/profile';
import {
  setTenantPublishState,
  updateTenantAvatarUrl,
  updateTenantProfile,
  updateTenantResumeUrl,
  updateTenantTheme,
} from '@/server/repositories/tenants.repo';

function revalidateTenantPaths(username: string): void {
  const publicPath = getPublicPortfolioPath(username);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/preview');
  revalidatePath('/dashboard/preview/resume');
  revalidatePath(publicPath);
  revalidatePath(getPublicResumePath(username));
  revalidatePath(`${publicPath}/opengraph-image`);
}

function getFormString(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === 'string' ? raw : '';
}

const PROFILE_FIELDS: ReadonlySet<string> = new Set<ProfileFieldName>([
  'displayName',
  'headline',
  'bio',
  'location',
  'resumeUrl',
  'contactEmail',
  'availabilityStatus',
  'availabilityNote',
]);

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const parsed = updateProfileSchema.safeParse({
    displayName: getFormString(formData, 'displayName'),
    headline: getFormString(formData, 'headline'),
    bio: getFormString(formData, 'bio'),
    location: getFormString(formData, 'location'),
    contactEmail: getFormString(formData, 'contactEmail'),
    availabilityStatus: getFormString(formData, 'availabilityStatus'),
    availabilityNote: getFormString(formData, 'availabilityNote'),
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<ProfileActionState['fieldErrors']> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === 'string' && PROFILE_FIELDS.has(key)) {
        const field = key as ProfileFieldName;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
    }

    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your input.',
      fieldErrors,
    };
  }

  const updated = await updateTenantProfile(tenant.id, user.id, parsed.data);
  if (!updated) {
    return { error: 'Could not update profile. Please try again.' };
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Profile saved.' };
}

export async function uploadAvatarAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const file = formData.get('avatar');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Please select a JPEG, PNG, or WebP image to upload.' };
  }

  const previousAvatarUrl = tenant.avatarUrl;
  const upload = await uploadOwnedAsset({
    userId: user.id,
    folder: 'avatars',
    file,
  });

  if (!upload.ok) {
    return { error: upload.error };
  }

  let updated;
  try {
    updated = await updateTenantAvatarUrl(
      tenant.id,
      user.id,
      upload.publicUrl,
    );
  } catch (error) {
    await deleteOwnedAssetByPublicUrl(user.id, upload.publicUrl);
    throw error;
  }

  if (!updated) {
    await deleteOwnedAssetByPublicUrl(user.id, upload.publicUrl);
    return { error: 'Image uploaded, but failed to save avatar URL.' };
  }

  if (previousAvatarUrl && previousAvatarUrl !== upload.publicUrl) {
    await deleteOwnedAssetByPublicUrl(user.id, previousAvatarUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Avatar updated.' };
}

export async function removeAvatarAction(): Promise<ProfileActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const previousAvatarUrl = tenant.avatarUrl;
  let updated;
  try {
    updated = await updateTenantAvatarUrl(tenant.id, user.id, null);
  } catch {
    return { error: 'Could not remove your avatar right now. Please try again.' };
  }

  if (!updated) {
    return { error: 'Could not remove your avatar right now. Please try again.' };
  }

  if (previousAvatarUrl) {
    await deleteOwnedAssetByPublicUrl(user.id, previousAvatarUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Avatar removed.' };
}

export async function selectAvatarPresetAction(
  _prevState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const parsed = selectAvatarPresetSchema.safeParse({
    presetId: getFormString(formData, 'presetId'),
  });
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        'Please select a valid built-in avatar.',
    };
  }

  const preset = getAvatarPresetById(parsed.data.presetId);
  if (!preset) {
    return { error: 'Please select a valid built-in avatar.' };
  }

  const previousAvatarUrl = tenant.avatarUrl;
  let updated;
  try {
    updated = await updateTenantAvatarUrl(tenant.id, user.id, preset.path);
  } catch {
    return { error: 'Could not update your avatar right now. Please try again.' };
  }

  if (!updated) {
    return { error: 'Could not update your avatar right now. Please try again.' };
  }

  if (previousAvatarUrl && previousAvatarUrl !== preset.path) {
    await deleteOwnedAssetByPublicUrl(user.id, previousAvatarUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: `Avatar updated to ${preset.label}.` };
}

export async function uploadResumeAction(
  _prevState: ResumeActionState,
  formData: FormData,
): Promise<ResumeActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const file = formData.get('resume');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Please select a PDF resume to upload.' };
  }

  const previousResumeUrl = tenant.resumeUrl;
  const upload = await uploadOwnedResume({
    userId: user.id,
    file,
  });

  if (!upload.ok) {
    return { error: upload.error };
  }

  let updated;
  try {
    updated = await updateTenantResumeUrl(
      tenant.id,
      user.id,
      upload.publicUrl,
    );
  } catch (error) {
    await deleteOwnedAssetByPublicUrl(user.id, upload.publicUrl);
    throw error;
  }

  if (!updated) {
    await deleteOwnedAssetByPublicUrl(user.id, upload.publicUrl);
    return { error: 'Resume uploaded, but failed to save resume URL.' };
  }

  if (previousResumeUrl && previousResumeUrl !== upload.publicUrl) {
    await deleteOwnedAssetByPublicUrl(user.id, previousResumeUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Resume PDF uploaded.' };
}

export async function updateResumeUrlAction(
  _prevState: ResumeActionState,
  formData: FormData,
): Promise<ResumeActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const parsed = updateResumeUrlSchema.safeParse({
    resumeUrl: getFormString(formData, 'resumeUrl'),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ??
      'Enter a valid http:// or https:// resume URL.';
    return {
      error: message,
      fieldError: message,
    };
  }

  const previousResumeUrl = tenant.resumeUrl;
  const updated = await updateTenantResumeUrl(
    tenant.id,
    user.id,
    parsed.data.resumeUrl,
  );

  if (!updated) {
    return { error: 'Could not save resume link. Please try again.' };
  }

  if (previousResumeUrl && previousResumeUrl !== parsed.data.resumeUrl) {
    await deleteOwnedAssetByPublicUrl(user.id, previousResumeUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Resume link saved.' };
}

export async function removeResumeAction(): Promise<ResumeActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const previousResumeUrl = tenant.resumeUrl;
  let updated;
  try {
    updated = await updateTenantResumeUrl(tenant.id, user.id, null);
  } catch {
    return { error: 'Could not remove your resume right now. Please try again.' };
  }

  if (!updated) {
    return { error: 'Could not remove your resume right now. Please try again.' };
  }

  if (previousResumeUrl) {
    await deleteOwnedAssetByPublicUrl(user.id, previousResumeUrl);
  }

  revalidateTenantPaths(tenant.username);
  return { success: 'Resume removed.' };
}

export async function togglePublishAction(
  _prevState: PublishActionState,
  formData: FormData,
): Promise<PublishActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard',
  });

  const parsed = togglePublishSchema.safeParse({
    publish: formData.get('publish') === 'true',
  });

  if (!parsed.success) {
    return { error: 'Invalid publish state requested.' };
  }

  const updated = await setTenantPublishState(
    tenant.id,
    user.id,
    parsed.data.publish,
  );

  if (!updated) {
    return { error: 'Could not update publish status.' };
  }

  revalidateTenantPaths(tenant.username);
  return { isPublished: updated.isPublished };
}

export async function updateThemeAction(
  _prevState: ThemeActionState,
  formData: FormData,
): Promise<ThemeActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const parsed = updateThemeSchema.safeParse({
    themeKey: getFormString(formData, 'themeKey'),
  });

  if (!parsed.success) {
    return { error: 'Please select a valid theme.' };
  }

  const updated = await updateTenantTheme(
    tenant.id,
    user.id,
    parsed.data.themeKey,
  );
  if (!updated) {
    return { error: 'Could not update theme. Please try again.' };
  }

  revalidateTenantPaths(tenant.username);
  return {
    success: `Switched theme to ${getThemeName(updated.themeKey)}.`,
    themeKey: updated.themeKey,
  };
}

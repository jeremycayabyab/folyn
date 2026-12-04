'use server';

import { revalidatePath } from 'next/cache';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  getPublicPortfolioPath,
  getPublicResumePath,
} from '@/lib/tenancy/resolver';
import {
  updateAccentColorSchema,
  updateSectionConfigSchema,
  type AccentActionState,
  type SectionConfigActionState,
} from '@/lib/validation/settings';
import { getFormString } from '@/server/actions/helpers';
import {
  updateTenantAccentColor,
  updateTenantSectionConfig,
} from '@/server/repositories/tenants.repo';

function revalidateSettingsPaths(username: string): void {
  const publicPath = getPublicPortfolioPath(username);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/settings');
  revalidatePath('/dashboard/preview');
  revalidatePath('/dashboard/preview/resume');
  revalidatePath(publicPath);
  revalidatePath(getPublicResumePath(username));
  revalidatePath(`${publicPath}/opengraph-image`);
}

export async function updateAccentColorAction(
  _prevState: AccentActionState,
  formData: FormData,
): Promise<AccentActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  const parsed = updateAccentColorSchema.safeParse({
    accentColor: getFormString(formData, 'accentColor'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message:
        parsed.error.issues[0]?.message ??
        'Accent color must be a valid 6-digit hex value.',
    };
  }

  const updated = await updateTenantAccentColor(
    tenant.id,
    user.id,
    parsed.data.accentColor,
  );

  if (!updated) {
    return {
      status: 'error',
      message: 'Could not update accent color. Please try again.',
    };
  }

  revalidateSettingsPaths(tenant.username);

  return {
    status: 'success',
    message: `Accent color updated to ${updated.accentColor}.`,
    accentColor: updated.accentColor,
  };
}

export async function updateSectionConfigAction(
  _prevState: SectionConfigActionState,
  formData: FormData,
): Promise<SectionConfigActionState> {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/settings',
  });

  const rawJson = getFormString(formData, 'sectionConfigJson');
  let rawValue: unknown;
  try {
    rawValue = JSON.parse(rawJson);
  } catch {
    return {
      status: 'error',
      message: 'Invalid section configuration payload.',
    };
  }

  const parsed = updateSectionConfigSchema.safeParse(rawValue);
  if (!parsed.success) {
    return {
      status: 'error',
      message:
        parsed.error.issues[0]?.message ??
        'Invalid section configuration. Please reset and try again.',
    };
  }

  const updated = await updateTenantSectionConfig(
    tenant.id,
    user.id,
    parsed.data,
  );

  if (!updated) {
    return {
      status: 'error',
      message: 'Could not save section order. Please try again.',
    };
  }

  revalidateSettingsPaths(tenant.username);

  return {
    status: 'success',
    message: 'Section visibility and order saved.',
    sectionConfig: updated.sectionConfig,
  };
}

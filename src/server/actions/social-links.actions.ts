'use server';

import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  reorderSocialLinkSchema,
  socialLinkFormSchema,
  socialLinkIdSchema,
  type SocialLinkActionState,
  type SocialLinkFieldName,
  type SocialLinkFormInput,
} from '@/lib/validation/social-link';
import {
  getFormString,
  mapZodFieldErrors,
  revalidateSectionPaths,
} from '@/server/actions/helpers';
import {
  createSocialLink,
  deleteSocialLink,
  reorderSocialLink,
  updateSocialLink,
} from '@/server/repositories/social-links.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';

const ROUTE = '/dashboard/links';

const SOCIAL_LINK_FIELDS: ReadonlySet<string> = new Set<SocialLinkFieldName>([
  'platform',
  'label',
  'url',
]);

function parseSocialLinkFormData(
  formData: FormData,
):
  | { ok: true; data: SocialLinkFormInput }
  | { ok: false; state: SocialLinkActionState } {
  const parsed = socialLinkFormSchema.safeParse({
    platform: getFormString(formData, 'platform'),
    label: getFormString(formData, 'label'),
    url: getFormString(formData, 'url'),
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        error: parsed.error.issues[0]?.message ?? 'Please check link fields.',
        fieldErrors: mapZodFieldErrors<SocialLinkFieldName>(
          parsed.error,
          SOCIAL_LINK_FIELDS,
        ),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createSocialLinkAction(
  _prevState: SocialLinkActionState,
  formData: FormData,
): Promise<SocialLinkActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = parseSocialLinkFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const limitCheck = await checkSectionItemLimit(tenant.id, 'socialLinks');
  if (!limitCheck.allowed) {
    return { error: limitCheck.error };
  }

  await createSocialLink(tenant.id, parsed.data);
  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Link added.' };
}

export async function updateSocialLinkAction(
  _prevState: SocialLinkActionState,
  formData: FormData,
): Promise<SocialLinkActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = socialLinkIdSchema.safeParse(
    getFormString(formData, 'socialLinkId'),
  );
  if (!idResult.success) {
    return { error: 'Invalid link identifier.' };
  }

  const parsed = parseSocialLinkFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const updated = await updateSocialLink(
    tenant.id,
    idResult.data,
    parsed.data,
  );
  if (!updated) {
    return { error: 'Link not found for your account.' };
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Link saved.' };
}

export async function deleteSocialLinkAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = socialLinkIdSchema.safeParse(
    getFormString(formData, 'socialLinkId'),
  );
  if (!idResult.success) {
    return;
  }

  await deleteSocialLink(tenant.id, idResult.data);
  revalidateSectionPaths(ROUTE, tenant.username);
}

export async function reorderSocialLinkAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = reorderSocialLinkSchema.safeParse({
    socialLinkId: getFormString(formData, 'socialLinkId'),
    direction: getFormString(formData, 'direction'),
  });
  if (!parsed.success) {
    return;
  }

  await reorderSocialLink(
    tenant.id,
    parsed.data.socialLinkId,
    parsed.data.direction,
  );
  revalidateSectionPaths(ROUTE, tenant.username);
}

'use server';

import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  experienceFormSchema,
  experienceIdSchema,
  reorderExperienceSchema,
  type ExperienceActionState,
  type ExperienceFieldName,
  type ExperienceFormInput,
} from '@/lib/validation/experience';
import {
  getFormString,
  mapZodFieldErrors,
  revalidateSectionPaths,
} from '@/server/actions/helpers';
import {
  createExperience,
  deleteExperience,
  reorderExperience,
  updateExperience,
} from '@/server/repositories/experiences.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';

const ROUTE = '/dashboard/experiences';

const EXPERIENCE_FIELDS: ReadonlySet<string> = new Set<ExperienceFieldName>([
  'company',
  'role',
  'location',
  'companyUrl',
  'startDate',
  'endDate',
  'description',
  'highlights',
]);

function parseExperienceFormData(
  formData: FormData,
):
  | { ok: true; data: ExperienceFormInput }
  | { ok: false; state: ExperienceActionState } {
  const rawHighlights = formData
    .getAll('highlights')
    .filter((value): value is string => typeof value === 'string');

  const parsed = experienceFormSchema.safeParse({
    company: getFormString(formData, 'company'),
    role: getFormString(formData, 'role'),
    location: getFormString(formData, 'location'),
    companyUrl: getFormString(formData, 'companyUrl'),
    startDate: getFormString(formData, 'startDate'),
    endDate: getFormString(formData, 'endDate'),
    isCurrent: formData.get('isCurrent') === 'on',
    description: getFormString(formData, 'description'),
    highlights: rawHighlights,
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        error:
          parsed.error.issues[0]?.message ?? 'Please check experience fields.',
        fieldErrors: mapZodFieldErrors<ExperienceFieldName>(
          parsed.error,
          EXPERIENCE_FIELDS,
        ),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createExperienceAction(
  _prevState: ExperienceActionState,
  formData: FormData,
): Promise<ExperienceActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = parseExperienceFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const limitCheck = await checkSectionItemLimit(tenant.id, 'experiences');
  if (!limitCheck.allowed) {
    return { error: limitCheck.error };
  }

  await createExperience(tenant.id, parsed.data);
  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Experience added.' };
}

export async function updateExperienceAction(
  _prevState: ExperienceActionState,
  formData: FormData,
): Promise<ExperienceActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = experienceIdSchema.safeParse(
    getFormString(formData, 'experienceId'),
  );
  if (!idResult.success) {
    return { error: 'Invalid experience identifier.' };
  }

  const parsed = parseExperienceFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const updated = await updateExperience(
    tenant.id,
    idResult.data,
    parsed.data,
  );
  if (!updated) {
    return { error: 'Experience not found for your account.' };
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Experience saved.' };
}

export async function deleteExperienceAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = experienceIdSchema.safeParse(
    getFormString(formData, 'experienceId'),
  );
  if (!idResult.success) {
    return;
  }

  await deleteExperience(tenant.id, idResult.data);
  revalidateSectionPaths(ROUTE, tenant.username);
}

export async function reorderExperienceAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = reorderExperienceSchema.safeParse({
    experienceId: getFormString(formData, 'experienceId'),
    direction: getFormString(formData, 'direction'),
  });
  if (!parsed.success) {
    return;
  }

  await reorderExperience(
    tenant.id,
    parsed.data.experienceId,
    parsed.data.direction,
  );
  revalidateSectionPaths(ROUTE, tenant.username);
}

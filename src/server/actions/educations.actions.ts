'use server';

import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  educationFormSchema,
  educationIdSchema,
  reorderEducationSchema,
  type EducationActionState,
  type EducationFieldName,
  type EducationFormInput,
} from '@/lib/validation/education';
import {
  getFormString,
  mapZodFieldErrors,
  revalidateSectionPaths,
} from '@/server/actions/helpers';
import {
  createEducation,
  deleteEducation,
  reorderEducation,
  updateEducation,
} from '@/server/repositories/educations.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';

const ROUTE = '/dashboard/education';

const EDUCATION_FIELDS: ReadonlySet<string> = new Set<EducationFieldName>([
  'institution',
  'degree',
  'fieldOfStudy',
  'location',
  'institutionUrl',
  'startDate',
  'endDate',
  'gpaOrHonors',
  'description',
]);

function parseEducationFormData(
  formData: FormData,
):
  | { ok: true; data: EducationFormInput }
  | { ok: false; state: EducationActionState } {
  const parsed = educationFormSchema.safeParse({
    institution: getFormString(formData, 'institution'),
    degree: getFormString(formData, 'degree'),
    fieldOfStudy: getFormString(formData, 'fieldOfStudy'),
    location: getFormString(formData, 'location'),
    institutionUrl: getFormString(formData, 'institutionUrl'),
    startDate: getFormString(formData, 'startDate'),
    endDate: getFormString(formData, 'endDate'),
    isCurrent: formData.get('isCurrent') === 'on',
    gpaOrHonors: getFormString(formData, 'gpaOrHonors'),
    description: getFormString(formData, 'description'),
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        error:
          parsed.error.issues[0]?.message ?? 'Please check education fields.',
        fieldErrors: mapZodFieldErrors<EducationFieldName>(
          parsed.error,
          EDUCATION_FIELDS,
        ),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createEducationAction(
  _prevState: EducationActionState,
  formData: FormData,
): Promise<EducationActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = parseEducationFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const limitCheck = await checkSectionItemLimit(tenant.id, 'educations');
  if (!limitCheck.allowed) {
    return { error: limitCheck.error };
  }

  await createEducation(tenant.id, parsed.data);
  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Education entry added.' };
}

export async function updateEducationAction(
  _prevState: EducationActionState,
  formData: FormData,
): Promise<EducationActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = educationIdSchema.safeParse(
    getFormString(formData, 'educationId'),
  );
  if (!idResult.success) {
    return { error: 'Invalid education identifier.' };
  }

  const parsed = parseEducationFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const updated = await updateEducation(tenant.id, idResult.data, parsed.data);
  if (!updated) {
    return { error: 'Education entry not found for your account.' };
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Education entry saved.' };
}

export async function deleteEducationAction(formData: FormData): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = educationIdSchema.safeParse(
    getFormString(formData, 'educationId'),
  );
  if (!idResult.success) {
    return;
  }

  await deleteEducation(tenant.id, idResult.data);
  revalidateSectionPaths(ROUTE, tenant.username);
}

export async function reorderEducationAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = reorderEducationSchema.safeParse({
    educationId: getFormString(formData, 'educationId'),
    direction: getFormString(formData, 'direction'),
  });
  if (!parsed.success) {
    return;
  }

  await reorderEducation(
    tenant.id,
    parsed.data.educationId,
    parsed.data.direction,
  );
  revalidateSectionPaths(ROUTE, tenant.username);
}

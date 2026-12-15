'use server';

import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  certificationFormSchema,
  certificationIdSchema,
  reorderCertificationSchema,
  type CertificationActionState,
  type CertificationFieldName,
  type CertificationFormInput,
} from '@/lib/validation/certification';
import {
  getFormString,
  mapZodFieldErrors,
  revalidateSectionPaths,
} from '@/server/actions/helpers';
import {
  createCertification,
  deleteCertification,
  reorderCertification,
  updateCertification,
} from '@/server/repositories/certifications.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';

const ROUTE = '/dashboard/certifications';

const CERTIFICATION_FIELDS: ReadonlySet<string> =
  new Set<CertificationFieldName>([
    'name',
    'issuer',
    'issueDate',
    'expirationDate',
    'credentialId',
    'credentialUrl',
  ]);

function parseCertificationFormData(
  formData: FormData,
):
  | { ok: true; data: CertificationFormInput }
  | { ok: false; state: CertificationActionState } {
  const parsed = certificationFormSchema.safeParse({
    name: getFormString(formData, 'name'),
    issuer: getFormString(formData, 'issuer'),
    issueDate: getFormString(formData, 'issueDate'),
    expirationDate: getFormString(formData, 'expirationDate'),
    credentialId: getFormString(formData, 'credentialId'),
    credentialUrl: getFormString(formData, 'credentialUrl'),
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        error:
          parsed.error.issues[0]?.message ??
          'Please check certification fields.',
        fieldErrors: mapZodFieldErrors<CertificationFieldName>(
          parsed.error,
          CERTIFICATION_FIELDS,
        ),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createCertificationAction(
  _prevState: CertificationActionState,
  formData: FormData,
): Promise<CertificationActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = parseCertificationFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const limitCheck = await checkSectionItemLimit(tenant.id, 'certifications');
  if (!limitCheck.allowed) {
    return { error: limitCheck.error };
  }

  await createCertification(tenant.id, parsed.data);
  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Certification added.' };
}

export async function updateCertificationAction(
  _prevState: CertificationActionState,
  formData: FormData,
): Promise<CertificationActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = certificationIdSchema.safeParse(
    getFormString(formData, 'certificationId'),
  );
  if (!idResult.success) {
    return { error: 'Invalid certification identifier.' };
  }

  const parsed = parseCertificationFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const updated = await updateCertification(
    tenant.id,
    idResult.data,
    parsed.data,
  );
  if (!updated) {
    return { error: 'Certification not found for your account.' };
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Certification saved.' };
}

export async function deleteCertificationAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = certificationIdSchema.safeParse(
    getFormString(formData, 'certificationId'),
  );
  if (!idResult.success) {
    return;
  }

  await deleteCertification(tenant.id, idResult.data);
  revalidateSectionPaths(ROUTE, tenant.username);
}

export async function reorderCertificationAction(
  formData: FormData,
): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = reorderCertificationSchema.safeParse({
    certificationId: getFormString(formData, 'certificationId'),
    direction: getFormString(formData, 'direction'),
  });
  if (!parsed.success) {
    return;
  }

  await reorderCertification(
    tenant.id,
    parsed.data.certificationId,
    parsed.data.direction,
  );
  revalidateSectionPaths(ROUTE, tenant.username);
}

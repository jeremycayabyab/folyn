'use server';

import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  reorderSkillSchema,
  skillFormSchema,
  skillIdSchema,
  type SkillActionState,
  type SkillFieldName,
  type SkillFormInput,
} from '@/lib/validation/skill';
import {
  getFormString,
  mapZodFieldErrors,
  revalidateSectionPaths,
} from '@/server/actions/helpers';
import {
  createSkill,
  deleteSkill,
  reorderSkill,
  updateSkill,
} from '@/server/repositories/skills.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';
import { parsePostgresUniqueViolation } from '@/server/repositories/tenants.repo';

const ROUTE = '/dashboard/skills';

const SKILL_FIELDS: ReadonlySet<string> = new Set<SkillFieldName>([
  'name',
  'category',
]);

function parseSkillFormData(
  formData: FormData,
):
  | { ok: true; data: SkillFormInput }
  | { ok: false; state: SkillActionState } {
  const parsed = skillFormSchema.safeParse({
    name: getFormString(formData, 'name'),
    category: getFormString(formData, 'category'),
  });

  if (!parsed.success) {
    return {
      ok: false,
      state: {
        error: parsed.error.issues[0]?.message ?? 'Please check skill fields.',
        fieldErrors: mapZodFieldErrors<SkillFieldName>(
          parsed.error,
          SKILL_FIELDS,
        ),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export async function createSkillAction(
  _prevState: SkillActionState,
  formData: FormData,
): Promise<SkillActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = parseSkillFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  const limitCheck = await checkSectionItemLimit(tenant.id, 'skills');
  if (!limitCheck.allowed) {
    return { error: limitCheck.error };
  }

  try {
    await createSkill(tenant.id, parsed.data);
  } catch (error) {
    if (parsePostgresUniqueViolation(error).isUnique) {
      return {
        error: 'You already added a skill with that name.',
        fieldErrors: { name: 'This skill is already in your list.' },
      };
    }
    throw error;
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Skill added.' };
}

export async function updateSkillAction(
  _prevState: SkillActionState,
  formData: FormData,
): Promise<SkillActionState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = skillIdSchema.safeParse(getFormString(formData, 'skillId'));
  if (!idResult.success) {
    return { error: 'Invalid skill identifier.' };
  }

  const parsed = parseSkillFormData(formData);
  if (!parsed.ok) {
    return parsed.state;
  }

  let updated = null;
  try {
    updated = await updateSkill(tenant.id, idResult.data, parsed.data);
  } catch (error) {
    if (parsePostgresUniqueViolation(error).isUnique) {
      return {
        error: 'You already added a skill with that name.',
        fieldErrors: { name: 'This skill name is already used.' },
      };
    }
    throw error;
  }

  if (!updated) {
    return { error: 'Skill not found for your account.' };
  }

  revalidateSectionPaths(ROUTE, tenant.username);
  return { success: 'Skill saved.' };
}

export async function deleteSkillAction(formData: FormData): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const idResult = skillIdSchema.safeParse(getFormString(formData, 'skillId'));
  if (!idResult.success) {
    return;
  }

  await deleteSkill(tenant.id, idResult.data);
  revalidateSectionPaths(ROUTE, tenant.username);
}

export async function reorderSkillAction(formData: FormData): Promise<void> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsed = reorderSkillSchema.safeParse({
    skillId: getFormString(formData, 'skillId'),
    direction: getFormString(formData, 'direction'),
  });
  if (!parsed.success) {
    return;
  }

  await reorderSkill(tenant.id, parsed.data.skillId, parsed.data.direction);
  revalidateSectionPaths(ROUTE, tenant.username);
}

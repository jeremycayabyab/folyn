import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import { educations, type EducationRow } from '@/db/schema';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

export interface EducationMutationInput {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  institutionUrl: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  gpaOrHonors: string;
  description: string;
}

export async function listEducationsByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<EducationRow[]> {
  return db
    .select()
    .from(educations)
    .where(eq(educations.tenantId, tenantId))
    .orderBy(asc(educations.sortOrder), asc(educations.createdAt));
}

export async function createEducation(
  tenantId: string,
  input: EducationMutationInput,
  db: Database = getDb(),
): Promise<EducationRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${educations.sortOrder})`,
    })
    .from(educations)
    .where(eq(educations.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const [created] = await db
    .insert(educations)
    .values({
      tenantId,
      institution: input.institution,
      degree: input.degree,
      fieldOfStudy: input.fieldOfStudy,
      location: input.location,
      institutionUrl: input.institutionUrl,
      startDate: input.startDate,
      endDate: input.isCurrent ? null : input.endDate,
      isCurrent: input.isCurrent,
      gpaOrHonors: input.gpaOrHonors,
      description: input.description,
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create education.');
  }

  return created;
}

export async function updateEducation(
  tenantId: string,
  educationId: string,
  input: EducationMutationInput,
  db: Database = getDb(),
): Promise<EducationRow | null> {
  const [updated] = await db
    .update(educations)
    .set({
      institution: input.institution,
      degree: input.degree,
      fieldOfStudy: input.fieldOfStudy,
      location: input.location,
      institutionUrl: input.institutionUrl,
      startDate: input.startDate,
      endDate: input.isCurrent ? null : input.endDate,
      isCurrent: input.isCurrent,
      gpaOrHonors: input.gpaOrHonors,
      description: input.description,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(educations.id, educationId),
        eq(educations.tenantId, tenantId),
      ),
    )
    .returning();

  return updated ?? null;
}

export async function deleteEducation(
  tenantId: string,
  educationId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(educations)
    .where(
      and(
        eq(educations.id, educationId),
        eq(educations.tenantId, tenantId),
      ),
    )
    .returning({ id: educations.id });

  return deleted.length > 0;
}

export async function reorderEducation(
  tenantId: string,
  educationId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listEducationsByTenant(tenantId, db);
  const reordered = swapOrderedItems(ordered, educationId, direction);
  if (!reordered) {
    return false;
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i += 1) {
      const item = reordered[i];
      if (!item || item.sortOrder === i) continue;

      await tx
        .update(educations)
        .set({ sortOrder: i, updatedAt: now })
        .where(
          and(
            eq(educations.id, item.id),
            eq(educations.tenantId, tenantId),
          ),
        );
    }
  });

  return true;
}

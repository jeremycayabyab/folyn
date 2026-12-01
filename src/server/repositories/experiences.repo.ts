import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import { experiences, type ExperienceRow } from '@/db/schema';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

export interface ExperienceMutationInput {
  company: string;
  role: string;
  location: string;
  companyUrl: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  highlights?: string[];
}

export async function listExperiencesByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<ExperienceRow[]> {
  return db
    .select()
    .from(experiences)
    .where(eq(experiences.tenantId, tenantId))
    .orderBy(asc(experiences.sortOrder), asc(experiences.createdAt));
}

export async function createExperience(
  tenantId: string,
  input: ExperienceMutationInput,
  db: Database = getDb(),
): Promise<ExperienceRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${experiences.sortOrder})`,
    })
    .from(experiences)
    .where(eq(experiences.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const [created] = await db
    .insert(experiences)
    .values({
      tenantId,
      company: input.company,
      role: input.role,
      location: input.location,
      companyUrl: input.companyUrl,
      startDate: input.startDate,
      endDate: input.isCurrent ? null : input.endDate,
      isCurrent: input.isCurrent,
      description: input.description,
      highlights: input.highlights ?? [],
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create experience.');
  }

  return created;
}

export async function updateExperience(
  tenantId: string,
  experienceId: string,
  input: ExperienceMutationInput,
  db: Database = getDb(),
): Promise<ExperienceRow | null> {
  const [updated] = await db
    .update(experiences)
    .set({
      company: input.company,
      role: input.role,
      location: input.location,
      companyUrl: input.companyUrl,
      startDate: input.startDate,
      endDate: input.isCurrent ? null : input.endDate,
      isCurrent: input.isCurrent,
      description: input.description,
      highlights: input.highlights ?? [],
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(experiences.id, experienceId),
        eq(experiences.tenantId, tenantId),
      ),
    )
    .returning();

  return updated ?? null;
}

export async function deleteExperience(
  tenantId: string,
  experienceId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(experiences)
    .where(
      and(
        eq(experiences.id, experienceId),
        eq(experiences.tenantId, tenantId),
      ),
    )
    .returning({ id: experiences.id });

  return deleted.length > 0;
}

export async function reorderExperience(
  tenantId: string,
  experienceId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listExperiencesByTenant(tenantId, db);
  const reordered = swapOrderedItems(ordered, experienceId, direction);
  if (!reordered) {
    return false;
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i += 1) {
      const item = reordered[i];
      if (!item || item.sortOrder === i) continue;

      await tx
        .update(experiences)
        .set({ sortOrder: i, updatedAt: now })
        .where(
          and(
            eq(experiences.id, item.id),
            eq(experiences.tenantId, tenantId),
          ),
        );
    }
  });

  return true;
}

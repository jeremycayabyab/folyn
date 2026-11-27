import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import { skills, type SkillProficiency, type SkillRow } from '@/db/schema';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

export interface SkillMutationInput {
  name: string;
  category: string;
  proficiency: SkillProficiency | null;
}

export async function listSkillsByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<SkillRow[]> {
  return db
    .select()
    .from(skills)
    .where(eq(skills.tenantId, tenantId))
    .orderBy(asc(skills.sortOrder), asc(skills.createdAt));
}

export async function createSkill(
  tenantId: string,
  input: SkillMutationInput,
  db: Database = getDb(),
): Promise<SkillRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${skills.sortOrder})`,
    })
    .from(skills)
    .where(eq(skills.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const [created] = await db
    .insert(skills)
    .values({
      tenantId,
      name: input.name,
      category: input.category,
      proficiency: input.proficiency,
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create skill.');
  }

  return created;
}

export async function updateSkill(
  tenantId: string,
  skillId: string,
  input: SkillMutationInput,
  db: Database = getDb(),
): Promise<SkillRow | null> {
  const [updated] = await db
    .update(skills)
    .set({
      name: input.name,
      category: input.category,
      proficiency: input.proficiency,
      updatedAt: new Date(),
    })
    .where(and(eq(skills.id, skillId), eq(skills.tenantId, tenantId)))
    .returning();

  return updated ?? null;
}

export async function deleteSkill(
  tenantId: string,
  skillId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(skills)
    .where(and(eq(skills.id, skillId), eq(skills.tenantId, tenantId)))
    .returning({ id: skills.id });

  return deleted.length > 0;
}

export async function reorderSkill(
  tenantId: string,
  skillId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listSkillsByTenant(tenantId, db);
  const reordered = swapOrderedItems(ordered, skillId, direction);
  if (!reordered) {
    return false;
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i += 1) {
      const item = reordered[i];
      if (!item) continue;

      await tx
        .update(skills)
        .set({ sortOrder: i, updatedAt: now })
        .where(and(eq(skills.id, item.id), eq(skills.tenantId, tenantId)));
    }
  });

  return true;
}

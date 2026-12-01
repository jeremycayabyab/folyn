import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import {
  socialLinks,
  type SocialLinkRow,
  type SocialPlatform,
} from '@/db/schema';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

export interface SocialLinkMutationInput {
  platform: SocialPlatform;
  label: string;
  url: string;
}

export async function listSocialLinksByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<SocialLinkRow[]> {
  return db
    .select()
    .from(socialLinks)
    .where(eq(socialLinks.tenantId, tenantId))
    .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.createdAt));
}

export async function createSocialLink(
  tenantId: string,
  input: SocialLinkMutationInput,
  db: Database = getDb(),
): Promise<SocialLinkRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${socialLinks.sortOrder})`,
    })
    .from(socialLinks)
    .where(eq(socialLinks.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const [created] = await db
    .insert(socialLinks)
    .values({
      tenantId,
      platform: input.platform,
      label: input.label,
      url: input.url,
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create social link.');
  }

  return created;
}

export async function updateSocialLink(
  tenantId: string,
  socialLinkId: string,
  input: SocialLinkMutationInput,
  db: Database = getDb(),
): Promise<SocialLinkRow | null> {
  const [updated] = await db
    .update(socialLinks)
    .set({
      platform: input.platform,
      label: input.label,
      url: input.url,
      updatedAt: new Date(),
    })
    .where(
      and(eq(socialLinks.id, socialLinkId), eq(socialLinks.tenantId, tenantId)),
    )
    .returning();

  return updated ?? null;
}

export async function deleteSocialLink(
  tenantId: string,
  socialLinkId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(socialLinks)
    .where(
      and(eq(socialLinks.id, socialLinkId), eq(socialLinks.tenantId, tenantId)),
    )
    .returning({ id: socialLinks.id });

  return deleted.length > 0;
}

export async function reorderSocialLink(
  tenantId: string,
  socialLinkId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listSocialLinksByTenant(tenantId, db);
  const reordered = swapOrderedItems(ordered, socialLinkId, direction);
  if (!reordered) {
    return false;
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i += 1) {
      const item = reordered[i];
      if (!item || item.sortOrder === i) continue;

      await tx
        .update(socialLinks)
        .set({ sortOrder: i, updatedAt: now })
        .where(
          and(eq(socialLinks.id, item.id), eq(socialLinks.tenantId, tenantId)),
        );
    }
  });

  return true;
}

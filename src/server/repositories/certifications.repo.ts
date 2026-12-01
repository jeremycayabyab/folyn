import { and, asc, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import { certifications, type CertificationRow } from '@/db/schema';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

export interface CertificationMutationInput {
  name: string;
  issuer: string;
  issueDate: string;
  expirationDate: string | null;
  credentialId: string;
  credentialUrl: string | null;
}

export async function listCertificationsByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<CertificationRow[]> {
  return db
    .select()
    .from(certifications)
    .where(eq(certifications.tenantId, tenantId))
    .orderBy(asc(certifications.sortOrder), asc(certifications.createdAt));
}

export async function createCertification(
  tenantId: string,
  input: CertificationMutationInput,
  db: Database = getDb(),
): Promise<CertificationRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${certifications.sortOrder})`,
    })
    .from(certifications)
    .where(eq(certifications.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const [created] = await db
    .insert(certifications)
    .values({
      tenantId,
      name: input.name,
      issuer: input.issuer,
      issueDate: input.issueDate,
      expirationDate: input.expirationDate,
      credentialId: input.credentialId,
      credentialUrl: input.credentialUrl,
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create certification.');
  }

  return created;
}

export async function updateCertification(
  tenantId: string,
  certificationId: string,
  input: CertificationMutationInput,
  db: Database = getDb(),
): Promise<CertificationRow | null> {
  const [updated] = await db
    .update(certifications)
    .set({
      name: input.name,
      issuer: input.issuer,
      issueDate: input.issueDate,
      expirationDate: input.expirationDate,
      credentialId: input.credentialId,
      credentialUrl: input.credentialUrl,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(certifications.id, certificationId),
        eq(certifications.tenantId, tenantId),
      ),
    )
    .returning();

  return updated ?? null;
}

export async function deleteCertification(
  tenantId: string,
  certificationId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(certifications)
    .where(
      and(
        eq(certifications.id, certificationId),
        eq(certifications.tenantId, tenantId),
      ),
    )
    .returning({ id: certifications.id });

  return deleted.length > 0;
}

export async function reorderCertification(
  tenantId: string,
  certificationId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listCertificationsByTenant(tenantId, db);
  const reordered = swapOrderedItems(ordered, certificationId, direction);
  if (!reordered) {
    return false;
  }

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i += 1) {
      const item = reordered[i];
      if (!item || item.sortOrder === i) continue;

      await tx
        .update(certifications)
        .set({ sortOrder: i, updatedAt: now })
        .where(
          and(
            eq(certifications.id, item.id),
            eq(certifications.tenantId, tenantId),
          ),
        );
    }
  });

  return true;
}

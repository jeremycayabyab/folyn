import { and, asc, eq, isNotNull, like, ne, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import { projects, type ProjectRow } from '@/db/schema';
import { slugifyProjectTitle } from '@/lib/validation/project';
import { parsePostgresUniqueViolation } from '@/server/repositories/tenants.repo';

export interface ProjectMutationInput {
  title: string;
  summary: string;
  description: string;
  repoUrl: string | null;
  liveUrl: string | null;
  imageUrl: string | null;
  tags: string[];
  isFeatured: boolean;
}

export async function listProjectsByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<ProjectRow[]> {
  return db
    .select()
    .from(projects)
    .where(eq(projects.tenantId, tenantId))
    .orderBy(asc(projects.sortOrder), asc(projects.createdAt));
}

export async function findProjectByIdForTenant(
  tenantId: string,
  projectId: string,
  db: Database = getDb(),
): Promise<ProjectRow | null> {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.tenantId, tenantId)))
    .limit(1);

  return project ?? null;
}

export async function generateUniqueProjectSlug(
  tenantId: string,
  title: string,
  excludeProjectId?: string,
  db: Database = getDb(),
): Promise<string> {
  const base = slugifyProjectTitle(title);

  const conditions = [
    eq(projects.tenantId, tenantId),
    like(projects.slug, `${base}%`),
  ];
  if (excludeProjectId) {
    conditions.push(ne(projects.id, excludeProjectId));
  }

  const existingRows = await db
    .select({ slug: projects.slug })
    .from(projects)
    .where(and(...conditions));

  const taken = new Set(existingRows.map((row) => row.slug));
  if (!taken.has(base)) {
    return base;
  }

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }

  return `${base}-${suffix}`;
}

export async function createProject(
  tenantId: string,
  input: ProjectMutationInput,
  db: Database = getDb(),
): Promise<ProjectRow> {
  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${projects.sortOrder})`,
    })
    .from(projects)
    .where(eq(projects.tenantId, tenantId));

  const nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  const slug = await generateUniqueProjectSlug(tenantId, input.title, undefined, db);

  const [created] = await db
    .insert(projects)
    .values({
      tenantId,
      title: input.title,
      slug,
      summary: input.summary,
      description: input.description,
      repoUrl: input.repoUrl,
      liveUrl: input.liveUrl,
      imageUrl: input.imageUrl,
      tags: input.tags,
      isFeatured: input.isFeatured,
      sortOrder: nextOrder,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create project.');
  }

  return created;
}

export async function updateProject(
  tenantId: string,
  projectId: string,
  input: ProjectMutationInput,
  db: Database = getDb(),
): Promise<ProjectRow | null> {
  const existing = await findProjectByIdForTenant(tenantId, projectId, db);
  if (!existing) {
    return null;
  }

  const slug =
    existing.title !== input.title
      ? await generateUniqueProjectSlug(tenantId, input.title, projectId, db)
      : existing.slug;

  const [updated] = await db
    .update(projects)
    .set({
      title: input.title,
      slug,
      summary: input.summary,
      description: input.description,
      repoUrl: input.repoUrl,
      liveUrl: input.liveUrl,
      imageUrl: input.imageUrl,
      tags: input.tags,
      isFeatured: input.isFeatured,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, projectId), eq(projects.tenantId, tenantId)))
    .returning();

  return updated ?? null;
}

export async function deleteProject(
  tenantId: string,
  projectId: string,
  db: Database = getDb(),
): Promise<boolean> {
  const deleted = await db
    .delete(projects)
    .where(and(eq(projects.id, projectId), eq(projects.tenantId, tenantId)))
    .returning({ id: projects.id });

  return deleted.length > 0;
}

export async function toggleProjectFeatured(
  tenantId: string,
  projectId: string,
  isFeatured: boolean,
  db: Database = getDb(),
): Promise<ProjectRow | null> {
  const [updated] = await db
    .update(projects)
    .set({
      isFeatured,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, projectId), eq(projects.tenantId, tenantId)))
    .returning();

  return updated ?? null;
}

export async function reorderProject(
  tenantId: string,
  projectId: string,
  direction: 'up' | 'down',
  db: Database = getDb(),
): Promise<boolean> {
  const ordered = await listProjectsByTenant(tenantId, db);
  const idx = ordered.findIndex((item) => item.id === projectId);
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;

  if (idx === -1 || targetIdx < 0 || targetIdx >= ordered.length) {
    return false;
  }

  const current = ordered[idx];
  const neighbor = ordered[targetIdx];
  if (!current || !neighbor) {
    return false;
  }

  ordered[idx] = neighbor;
  ordered[targetIdx] = current;

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < ordered.length; i += 1) {
      const item = ordered[i];
      if (!item || item.sortOrder === i) continue;

      await tx
        .update(projects)
        .set({ sortOrder: i, updatedAt: now })
        .where(and(eq(projects.id, item.id), eq(projects.tenantId, tenantId)));
    }
  });

  return true;
}

export interface ImportGitHubProjectRepoInput {
  githubRepoId: number;
  title: string;
  summary: string;
  repoUrl: string;
  liveUrl: string | null;
  tags: string[];
}

export async function listImportedGitHubRepoIdsByTenant(
  tenantId: string,
  db: Database = getDb(),
): Promise<number[]> {
  const rows = await db
    .select({ githubRepoId: projects.githubRepoId })
    .from(projects)
    .where(
      and(eq(projects.tenantId, tenantId), isNotNull(projects.githubRepoId)),
    );

  return rows.flatMap((row) =>
    row.githubRepoId !== null ? [row.githubRepoId] : [],
  );
}

export async function importGitHubProjects(
  tenantId: string,
  items: ImportGitHubProjectRepoInput[],
  db: Database = getDb(),
): Promise<{ importedCount: number; skippedCount: number }> {
  const existingIds = new Set(
    await listImportedGitHubRepoIdsByTenant(tenantId, db),
  );

  const [orderRow] = await db
    .select({
      maxOrder: sql<number | null>`max(${projects.sortOrder})`,
    })
    .from(projects)
    .where(eq(projects.tenantId, tenantId));

  let nextOrder =
    orderRow?.maxOrder !== null && orderRow?.maxOrder !== undefined
      ? Number(orderRow.maxOrder) + 1
      : 0;

  let importedCount = 0;
  let skippedCount = 0;

  for (const item of items) {
    if (existingIds.has(item.githubRepoId)) {
      skippedCount += 1;
      continue;
    }

    const slug = await generateUniqueProjectSlug(
      tenantId,
      item.title,
      undefined,
      db,
    );

    try {
      await db.insert(projects).values({
        tenantId,
        title: item.title,
        slug,
        summary: item.summary,
        description: '',
        repoUrl: item.repoUrl,
        liveUrl: item.liveUrl,
        imageUrl: null,
        tags: item.tags,
        isFeatured: false,
        sortOrder: nextOrder,
        githubRepoId: item.githubRepoId,
      });

      existingIds.add(item.githubRepoId);
      nextOrder += 1;
      importedCount += 1;
    } catch (error) {
      if (parsePostgresUniqueViolation(error).isUnique) {
        skippedCount += 1;
      } else {
        throw error;
      }
    }
  }

  return { importedCount, skippedCount };
}

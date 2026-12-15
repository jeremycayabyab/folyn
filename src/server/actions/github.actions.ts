'use server';

import { fetchPublicGitHubRepos } from '@/lib/github/client';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  githubUsernameSchema,
  importGitHubReposSchema,
  type FetchGitHubReposState,
  type ImportGitHubReposState,
} from '@/lib/validation/github';
import { getFormString, revalidateSectionPaths } from '@/server/actions/helpers';
import {
  importGitHubProjects,
  listImportedGitHubRepoIdsByTenant,
} from '@/server/repositories/projects.repo';
import { checkSectionItemLimit } from '@/server/repositories/section-limits';

const ROUTE = '/dashboard/projects';

export async function fetchGitHubReposAction(
  _prevState: FetchGitHubReposState,
  formData: FormData,
): Promise<FetchGitHubReposState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  const parsedUsername = githubUsernameSchema.safeParse(
    getFormString(formData, 'githubUsername'),
  );
  if (!parsedUsername.success) {
    return {
      error:
        parsedUsername.error.issues[0]?.message ?? 'Enter a GitHub username.',
    };
  }

  const [result, importedRepoIds] = await Promise.all([
    fetchPublicGitHubRepos(parsedUsername.data),
    listImportedGitHubRepoIdsByTenant(tenant.id),
  ]);

  if (!result.ok) {
    return { error: result.error, username: parsedUsername.data };
  }

  return {
    username: result.username,
    repos: result.repos,
    importedRepoIds,
  };
}

export async function importGitHubReposAction(
  _prevState: ImportGitHubReposState,
  formData: FormData,
): Promise<ImportGitHubReposState> {
  const { tenant } = await requireOwnedTenant({ nextPath: ROUTE });

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(getFormString(formData, 'reposJson'));
  } catch {
    return { error: 'Invalid repository selection payload.' };
  }

  const parsed = importGitHubReposSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        'Please select valid repositories to import.',
    };
  }

  const existingImported = new Set(
    await listImportedGitHubRepoIdsByTenant(tenant.id),
  );
  const newRepoCount = parsed.data.filter(
    (repo) => !existingImported.has(repo.githubRepoId),
  ).length;
  if (newRepoCount > 0) {
    const limitCheck = await checkSectionItemLimit(
      tenant.id,
      'projects',
      newRepoCount,
    );
    if (!limitCheck.allowed) {
      return { error: limitCheck.error };
    }
  }

  const { importedCount, skippedCount } = await importGitHubProjects(
    tenant.id,
    parsed.data,
  );

  const importedRepoIds = await listImportedGitHubRepoIdsByTenant(tenant.id);
  revalidateSectionPaths(ROUTE, tenant.username);

  const message =
    importedCount > 0
      ? `Imported ${importedCount} ${importedCount === 1 ? 'project' : 'projects'}${skippedCount > 0 ? ` (${skippedCount} already imported)` : ''}.`
      : 'All selected repositories were already imported.';

  return {
    success: message,
    importedCount,
    skippedCount,
    importedRepoIds,
  };
}

'use client';

import { useActionState, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  Loader2,
  Search,
  Star,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mapGitHubRepoToProjectInput } from '@/lib/github/client';
import type {
  FetchGitHubReposState,
  GitHubPublicRepo,
  ImportGitHubReposState,
} from '@/lib/validation/github';
import {
  fetchGitHubReposAction,
  importGitHubReposAction,
} from '@/server/actions/github.actions';

interface GitHubRepoImporterProps {
  defaultUsername: string;
  initialImportedRepoIds: number[];
}

const INITIAL_FETCH_STATE: FetchGitHubReposState = {};
const INITIAL_IMPORT_STATE: ImportGitHubReposState = {};

export function GitHubRepoImporter({
  defaultUsername,
  initialImportedRepoIds,
}: GitHubRepoImporterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hideForks, setHideForks] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const [fetchState, fetchAction, isFetching] = useActionState<
    FetchGitHubReposState,
    FormData
  >(async (prevState, formData) => {
    const result = await fetchGitHubReposAction(prevState, formData);
    setSelectedIds(new Set());
    return result;
  }, INITIAL_FETCH_STATE);

  const [importState, importAction, isImporting] = useActionState<
    ImportGitHubReposState,
    FormData
  >(async (prevState, formData) => {
    const result = await importGitHubReposAction(prevState, formData);
    if (result.success) {
      setSelectedIds(new Set());
    }
    return result;
  }, INITIAL_IMPORT_STATE);

  const importedIdSet = useMemo(() => {
    return new Set([
      ...initialImportedRepoIds,
      ...(fetchState.importedRepoIds ?? []),
      ...(importState.importedRepoIds ?? []),
    ]);
  }, [
    initialImportedRepoIds,
    fetchState.importedRepoIds,
    importState.importedRepoIds,
  ]);

  const visibleRepos = useMemo(() => {
    const repos = fetchState.repos ?? [];
    return hideForks ? repos.filter((repo) => !repo.isFork) : repos;
  }, [fetchState.repos, hideForks]);

  const selectableRepos = useMemo(
    () => visibleRepos.filter((repo) => !importedIdSet.has(repo.id)),
    [visibleRepos, importedIdSet],
  );

  const selectedRepos = useMemo(
    () =>
      selectableRepos.filter((repo) => selectedIds.has(repo.id)),
    [selectableRepos, selectedIds],
  );

  const serializedSelection = useMemo(
    () => JSON.stringify(selectedRepos.map(mapGitHubRepoToProjectInput)),
    [selectedRepos],
  );

  function toggleRepo(repo: GitHubPublicRepo) {
    if (importedIdSet.has(repo.id)) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(repo.id)) {
        next.delete(repo.id);
      } else if (next.size < 15) {
        next.add(repo.id);
      }
      return next;
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <FolderGit2 className="size-4" />
            Import from GitHub
          </CardTitle>
          <CardDescription>
            Fetch your public GitHub repositories and import them directly into
            your projects list without duplicates.
          </CardDescription>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? (
            <>
              Hide importer
              <ChevronUp className="size-3.5" />
            </>
          ) : (
            <>
              Import repos
              <ChevronDown className="size-3.5" />
            </>
          )}
        </Button>
      </CardHeader>

      {isOpen ? (
        <CardContent className="space-y-4 border-t pt-5">
          <form
            action={fetchAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="github-username-lookup">GitHub username</Label>
              <Input
                id="github-username-lookup"
                name="githubUsername"
                defaultValue={fetchState.username ?? defaultUsername}
                placeholder="octocat"
                maxLength={39}
                required
              />
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={isFetching || isImporting}
            >
              {isFetching ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Fetching...
                </>
              ) : (
                <>
                  <Search className="size-3.5" />
                  Fetch public repos
                </>
              )}
            </Button>
          </form>

          {fetchState.error ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {fetchState.error}
            </div>
          ) : null}

          {importState.error ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {importState.error}
            </div>
          ) : null}

          {importState.success ? (
            <div
              role="status"
              className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
            >
              {importState.success}
            </div>
          ) : null}

          {fetchState.repos ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <label className="flex items-center gap-2 text-foreground">
                  <input
                    type="checkbox"
                    checked={hideForks}
                    onChange={(event) => setHideForks(event.target.checked)}
                    className="size-4 rounded border-input accent-primary"
                  />
                  <span>Hide forked repositories</span>
                </label>

                <div className="flex items-center gap-3">
                  <span>
                    Showing {visibleRepos.length} of {fetchState.repos.length}
                  </span>
                  {selectableRepos.length > 0 ? (
                    <button
                      type="button"
                      className="font-medium text-foreground underline underline-offset-4"
                      onClick={() =>
                        setSelectedIds(
                          new Set(selectableRepos.slice(0, 15).map((r) => r.id)),
                        )
                      }
                    >
                      Select up to 15
                    </button>
                  ) : null}
                  {selectedIds.size > 0 ? (
                    <button
                      type="button"
                      className="font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      onClick={() => setSelectedIds(new Set())}
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              </div>

              {visibleRepos.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No matching public repositories found.
                </p>
              ) : (
                <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                  {visibleRepos.map((repo) => {
                    const alreadyImported = importedIdSet.has(repo.id);
                    const checked = selectedIds.has(repo.id);

                    return (
                      <label
                        key={repo.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                          alreadyImported
                            ? 'cursor-not-allowed bg-muted/40 opacity-70'
                            : checked
                              ? 'border-primary bg-primary/5'
                              : 'hover:bg-muted/30'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={alreadyImported || isImporting}
                          onChange={() => toggleRepo(repo)}
                          className="mt-0.5 size-4 rounded border-input accent-primary"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{repo.name}</span>
                            {repo.language ? (
                              <Badge variant="secondary" className="font-mono text-[11px]">
                                {repo.language}
                              </Badge>
                            ) : null}
                            {repo.stars > 0 ? (
                              <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                                <Star className="size-3" />
                                {repo.stars}
                              </span>
                            ) : null}
                            {repo.isFork ? (
                              <Badge variant="outline" className="text-[11px]">
                                Fork
                              </Badge>
                            ) : null}
                            {alreadyImported ? (
                              <Badge variant="default" className="gap-1 text-[11px]">
                                <CheckCircle2 className="size-3" />
                                Imported
                              </Badge>
                            ) : null}
                          </div>

                          {repo.description ? (
                            <p className="line-clamp-2 text-xs text-muted-foreground">
                              {repo.description}
                            </p>
                          ) : null}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              {selectableRepos.length > 0 ? (
                <form action={importAction} className="flex justify-end pt-1">
                  <input
                    type="hidden"
                    name="reposJson"
                    value={serializedSelection}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={selectedRepos.length === 0 || isImporting}
                  >
                    {isImporting ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      `Import selected (${selectedRepos.length})`
                    )}
                  </Button>
                </form>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  );
}

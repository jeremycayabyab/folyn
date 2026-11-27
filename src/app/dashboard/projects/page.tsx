import { GitHubRepoImporter } from '@/components/dashboard/GitHubRepoImporter';
import { ProjectForm } from '@/components/dashboard/ProjectForm';
import { ProjectItemCard } from '@/components/dashboard/ProjectItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listProjectsByTenant } from '@/server/repositories/projects.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardProjectsPage() {
  const { user, tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/projects',
  });
  const projectList = await listProjectsByTenant(tenant.id);

  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const defaultGitHubUsername =
    typeof metadata?.user_name === 'string' ? metadata.user_name : '';

  const importedGitHubRepoIds = projectList.flatMap((project) =>
    project.githubRepoId !== null ? [project.githubRepoId] : [],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Showcase shipped apps, open-source tools, design case studies, and
          technical highlights.
        </p>
      </div>

      <GitHubRepoImporter
        defaultUsername={defaultGitHubUsername}
        initialImportedRepoIds={importedGitHubRepoIds}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Project</CardTitle>
          <CardDescription>
            Projects are ordered top-to-bottom on your portfolio. Star items to
            highlight them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProjectForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
            Your Projects ({projectList.length})
          </h2>
        </div>

        {projectList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No projects added yet. Import repositories from GitHub or use the
              form above to add your first project.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {projectList.map((project, index) => (
              <ProjectItemCard
                key={project.id}
                project={project}
                isFirst={index === 0}
                isLast={index === projectList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import Link from 'next/link';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { AnalyticsSummaryCard } from '@/components/dashboard/AnalyticsSummaryCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';
import { getTenantAnalyticsSummary } from '@/server/repositories/analytics.repo';
import { listCertificationsByTenant } from '@/server/repositories/certifications.repo';
import { listEducationsByTenant } from '@/server/repositories/educations.repo';
import { listExperiencesByTenant } from '@/server/repositories/experiences.repo';
import { listProjectsByTenant } from '@/server/repositories/projects.repo';
import { listSkillsByTenant } from '@/server/repositories/skills.repo';
import { listSocialLinksByTenant } from '@/server/repositories/social-links.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { tenant } = await requireOwnedTenant({ nextPath: '/dashboard' });
  const [
    projectList,
    experienceList,
    educationList,
    certificationList,
    skillList,
    socialLinkList,
    analyticsSummary,
  ] = await Promise.all([
    listProjectsByTenant(tenant.id),
    listExperiencesByTenant(tenant.id),
    listEducationsByTenant(tenant.id),
    listCertificationsByTenant(tenant.id),
    listSkillsByTenant(tenant.id),
    listSocialLinksByTenant(tenant.id),
    getTenantAnalyticsSummary(tenant.id),
  ]);
  const portfolioPath = getPublicPortfolioPath(tenant.username);

  const checklist = [
    {
      label: 'Display name set',
      done: Boolean(tenant.displayName.trim()),
    },
    {
      label: 'Headline added',
      done: Boolean(tenant.headline.trim()),
    },
    {
      label: 'Bio written',
      done: Boolean(tenant.bio.trim()),
    },
    {
      label: 'Avatar uploaded',
      done: Boolean(tenant.avatarUrl),
    },
    {
      label: 'At least 1 project added',
      done: projectList.length > 0,
    },
    {
      label: 'Portfolio published',
      done: tenant.isPublished,
    },
  ];

  const completedCount = checklist.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {tenant.displayName || tenant.username}
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your portfolio content privately before sharing{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {portfolioPath}
          </code>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Portfolio Snapshot</CardTitle>
            <CardDescription>
              Active link, content counts, theme, and visibility status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Portfolio link</span>
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                {portfolioPath}
              </code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Projects</span>
              <span className="font-mono font-medium">{projectList.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Experiences</span>
              <span className="font-mono font-medium">
                {experienceList.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Education</span>
              <span className="font-mono font-medium">
                {educationList.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Certifications</span>
              <span className="font-mono font-medium">
                {certificationList.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Skills</span>
              <span className="font-mono font-medium">{skillList.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Social Links</span>
              <span className="font-mono font-medium">
                {socialLinkList.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Theme</span>
              <Badge variant="outline" className="capitalize">
                {tenant.themeKey}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={tenant.isPublished ? 'default' : 'secondary'}>
                {tenant.isPublished ? 'Published' : 'Draft'}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button size="sm" asChild>
                <Link href="/dashboard/profile">
                  Edit profile
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard/projects">Manage projects</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile Completeness</CardTitle>
            <CardDescription>
              {completedCount} of {checklist.length} setup items complete
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {checklist.map((item) => (
              <div key={item.label} className="flex items-center gap-2.5">
                {item.done ? (
                  <CheckCircle2 className="size-4 text-primary" />
                ) : (
                  <Circle className="size-4 text-muted-foreground/50" />
                )}
                <span
                  className={
                    item.done ? 'text-foreground' : 'text-muted-foreground'
                  }
                >
                  {item.label}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <AnalyticsSummaryCard
        summary={analyticsSummary}
        isPublished={tenant.isPublished}
      />
    </div>
  );
}

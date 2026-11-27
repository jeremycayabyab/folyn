import {
  BarChart3,
  Eye,
  FileText,
  FolderGit2,
  Globe,
  Link2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { TenantAnalyticsSummary } from '@/server/repositories/analytics.repo';

interface AnalyticsSummaryCardProps {
  summary: TenantAnalyticsSummary;
  isPublished: boolean;
}

export function AnalyticsSummaryCard({
  summary,
  isPublished,
}: AnalyticsSummaryCardProps) {
  const metrics = [
    {
      label: 'Page Views',
      value: summary.pageViews,
      sublabel: `${summary.recentPageViews} in last ${summary.windowDays}d`,
      icon: Eye,
    },
    {
      label: 'Project Clicks',
      value: summary.projectClicks,
      sublabel: 'Live site & repo links',
      icon: FolderGit2,
    },
    {
      label: 'Social Clicks',
      value: summary.socialClicks,
      sublabel: 'Connected profiles',
      icon: Link2,
    },
    {
      label: 'Resume Clicks',
      value: summary.resumeClicks,
      sublabel: `${summary.recentClicks} total clicks (${summary.windowDays}d)`,
      icon: FileText,
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Portfolio Analytics</CardTitle>
          </div>
          <CardDescription>
            Cookie-free, privacy-friendly traffic counts (hostname-only
            referrers, zero IPs or personal data).
          </CardDescription>
        </div>

        <Badge variant="outline" className="w-fit font-mono text-xs">
          Last {summary.windowDays}d · {summary.recentPageViews} views /{' '}
          {summary.recentClicks} clicks
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="space-y-1.5 rounded-lg border bg-muted/20 p-3.5"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{metric.label}</span>
                  <Icon className="size-3.5" />
                </div>
                <p className="font-mono text-2xl font-bold tracking-tight">
                  {metric.value}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {metric.sublabel}
                </p>
              </div>
            );
          })}
        </div>

        <div className="space-y-2 border-t pt-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Globe className="size-3.5" />
            <span>Top Referrer Hosts</span>
          </div>

          {summary.topReferrers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {summary.topReferrers.map((referrer) => (
                <div
                  key={referrer.host}
                  className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1 text-xs"
                >
                  <span className="font-mono text-foreground">
                    {referrer.host}
                  </span>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {referrer.count}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              {isPublished
                ? 'No external referrers recorded yet. Direct visits and self-navigation do not create referrer entries.'
                : 'Publish your portfolio to start recording page views and link clicks.'}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

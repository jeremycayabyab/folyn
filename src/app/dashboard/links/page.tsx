import { SocialLinkForm } from '@/components/dashboard/SocialLinkForm';
import { SocialLinkItemCard } from '@/components/dashboard/SocialLinkItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listSocialLinksByTenant } from '@/server/repositories/social-links.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardSocialLinksPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/links',
  });
  const linkList = await listSocialLinksByTenant(tenant.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Social Links</h1>
        <p className="text-sm text-muted-foreground">
          Connect GitHub, LinkedIn, Dribbble, personal sites, or a direct{' '}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            mailto:
          </code>{' '}
          address.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Social Link</CardTitle>
          <CardDescription>
            Links accept https://, http://, and mailto: schemes only.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SocialLinkForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          Your Links ({linkList.length})
        </h2>

        {linkList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No social links added yet. Add your first link above.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {linkList.map((link, index) => (
              <SocialLinkItemCard
                key={link.id}
                link={link}
                isFirst={index === 0}
                isLast={index === linkList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

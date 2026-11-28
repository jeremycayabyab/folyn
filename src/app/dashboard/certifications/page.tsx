import { CertificationForm } from '@/components/dashboard/CertificationForm';
import { CertificationItemCard } from '@/components/dashboard/CertificationItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listCertificationsByTenant } from '@/server/repositories/certifications.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardCertificationsPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/certifications',
  });
  const certificationList = await listCertificationsByTenant(tenant.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Certifications</h1>
        <p className="text-sm text-muted-foreground">
          Showcase verified cloud certifications, licenses, and technical
          credentials.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Certification</CardTitle>
          <CardDescription>
            Include optional credential IDs and verification URLs for
            recruiters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CertificationForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          Your Certifications ({certificationList.length})
        </h2>

        {certificationList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No certifications added yet. Add your first credential above.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {certificationList.map((certification, index) => (
              <CertificationItemCard
                key={certification.id}
                certification={certification}
                isFirst={index === 0}
                isLast={index === certificationList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

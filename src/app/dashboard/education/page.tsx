import { EducationForm } from '@/components/dashboard/EducationForm';
import { EducationItemCard } from '@/components/dashboard/EducationItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listEducationsByTenant } from '@/server/repositories/educations.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardEducationPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/education',
  });
  const educationList = await listEducationsByTenant(tenant.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Education</h1>
        <p className="text-sm text-muted-foreground">
          Add university degrees, bootcamps, fellowships, and academic honors.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Education</CardTitle>
          <CardDescription>
            Order entries from most recent to oldest (or customize with Move
            Up/Down).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EducationForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          Your Education ({educationList.length})
        </h2>

        {educationList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No education entries added yet. Add your first degree or program
              above.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {educationList.map((education, index) => (
              <EducationItemCard
                key={education.id}
                education={education}
                isFirst={index === 0}
                isLast={index === educationList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

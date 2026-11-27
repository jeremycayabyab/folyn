import { ExperienceForm } from '@/components/dashboard/ExperienceForm';
import { ExperienceItemCard } from '@/components/dashboard/ExperienceItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listExperiencesByTenant } from '@/server/repositories/experiences.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardExperiencesPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/experiences',
  });
  const experienceList = await listExperiencesByTenant(tenant.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Experiences</h1>
        <p className="text-sm text-muted-foreground">
          Add work roles, internships, freelance engagements, or leadership
          experience.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Experience</CardTitle>
          <CardDescription>
            Order entries from most recent to oldest (or customize with Move
            Up/Down).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExperienceForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          Your Experience Timeline ({experienceList.length})
        </h2>

        {experienceList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No experiences added yet. Add your first role above.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {experienceList.map((experience, index) => (
              <ExperienceItemCard
                key={experience.id}
                experience={experience}
                isFirst={index === 0}
                isLast={index === experienceList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

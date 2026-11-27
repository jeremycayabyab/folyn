import { SkillForm } from '@/components/dashboard/SkillForm';
import { SkillItemCard } from '@/components/dashboard/SkillItemCard';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { listSkillsByTenant } from '@/server/repositories/skills.repo';

export const dynamic = 'force-dynamic';

export default async function DashboardSkillsPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/skills',
  });
  const skillList = await listSkillsByTenant(tenant.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Skills</h1>
        <p className="text-sm text-muted-foreground">
          Group languages, frameworks, tools, or design skills by category.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Skill</CardTitle>
          <CardDescription>
            Skills appear grouped by category on your portfolio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SkillForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-muted-foreground uppercase">
          Your Skills ({skillList.length})
        </h2>

        {skillList.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No skills added yet. Add your first skill above.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {skillList.map((skill, index) => (
              <SkillItemCard
                key={skill.id}
                skill={skill}
                isFirst={index === 0}
                isLast={index === skillList.length - 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

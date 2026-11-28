import { AccentColorCard } from '@/components/dashboard/AccentColorCard';
import { AvatarUploadCard } from '@/components/dashboard/AvatarUploadCard';
import { ProfileEditorForm } from '@/components/dashboard/ProfileEditorForm';
import { ThemeSwitcherCard } from '@/components/dashboard/ThemeSwitcherCard';
import { requireOwnedTenant } from '@/lib/tenancy/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardProfilePage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/profile',
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Update your identity, headline, bio, avatar, and contact details.
        </p>
      </div>

      <ThemeSwitcherCard initialThemeKey={tenant.themeKey} />

      <AccentColorCard initialAccentColor={tenant.accentColor} />

      <AvatarUploadCard
        avatarUrl={tenant.avatarUrl}
        displayName={tenant.displayName}
        username={tenant.username}
      />

      <ProfileEditorForm
        initialValues={{
          displayName: tenant.displayName,
          headline: tenant.headline,
          bio: tenant.bio,
          location: tenant.location,
          resumeUrl: tenant.resumeUrl ?? '',
          contactEmail: tenant.contactEmail ?? '',
          availabilityStatus: tenant.availabilityStatus ?? '',
          availabilityNote: tenant.availabilityNote,
        }}
      />
    </div>
  );
}

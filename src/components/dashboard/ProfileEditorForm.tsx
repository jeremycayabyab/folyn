'use client';

import { useActionState, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  AVAILABILITY_STATUS_OPTIONS,
  type ProfileActionState,
} from '@/lib/validation/profile';
import { updateProfileAction } from '@/server/actions/profile.actions';

interface ProfileEditorFormProps {
  initialValues: {
    displayName: string;
    headline: string;
    bio: string;
    location: string;
    resumeUrl: string;
    contactEmail: string;
    availabilityStatus: string;
    availabilityNote: string;
  };
}

const INITIAL_STATE: ProfileActionState = {};

export function ProfileEditorForm({ initialValues }: ProfileEditorFormProps) {
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialValues.availabilityStatus,
  );
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    INITIAL_STATE,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Profile Details</CardTitle>
        <CardDescription>
          This information appears in the hero and header of your public
          portfolio.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {state.error}
            </div>
          ) : null}

          {state.success ? (
            <div
              role="status"
              className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
            >
              {state.success}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-display-name">Display name</Label>
              <Input
                id="profile-display-name"
                name="displayName"
                defaultValue={initialValues.displayName}
                placeholder="Jane Doe"
                maxLength={100}
                required
              />
              {state.fieldErrors?.displayName ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.displayName}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-location">Location</Label>
              <Input
                id="profile-location"
                name="location"
                defaultValue={initialValues.location}
                placeholder="Manila, PH · Remote"
                maxLength={100}
              />
              {state.fieldErrors?.location ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.location}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-headline">Headline</Label>
            <Input
              id="profile-headline"
              name="headline"
              defaultValue={initialValues.headline}
              placeholder="Full-Stack TypeScript Engineer building reliable web apps"
              maxLength={160}
            />
            {state.fieldErrors?.headline ? (
              <p className="text-xs text-destructive">
                {state.fieldErrors.headline}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-bio">Bio</Label>
            <Textarea
              id="profile-bio"
              name="bio"
              defaultValue={initialValues.bio}
              placeholder="Tell visitors what you build, your focus areas, and what you are excited to work on next."
              maxLength={2000}
              rows={5}
            />
            {state.fieldErrors?.bio ? (
              <p className="text-xs text-destructive">
                {state.fieldErrors.bio}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-resume-url">Resume URL</Label>
              <Input
                id="profile-resume-url"
                name="resumeUrl"
                type="url"
                defaultValue={initialValues.resumeUrl}
                placeholder="https://example.com/resume.pdf"
              />
              {state.fieldErrors?.resumeUrl ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.resumeUrl}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-contact-email">Public contact email</Label>
              <Input
                id="profile-contact-email"
                name="contactEmail"
                type="email"
                defaultValue={initialValues.contactEmail}
                placeholder="hello@example.com"
              />
              {state.fieldErrors?.contactEmail ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.contactEmail}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-availability-status">
                Availability status
              </Label>
              <select
                id="profile-availability-status"
                name="availabilityStatus"
                value={availabilityStatus}
                onChange={(event) => setAvailabilityStatus(event.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <option value="">Hidden (not shown)</option>
                {AVAILABILITY_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {state.fieldErrors?.availabilityStatus ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.availabilityStatus}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-availability-note">
                Availability note (optional)
              </Label>
              <Input
                id="profile-availability-note"
                name="availabilityNote"
                defaultValue={initialValues.availabilityNote}
                placeholder="Remote · Full-stack roles"
                maxLength={100}
                disabled={!availabilityStatus}
              />
              {state.fieldErrors?.availabilityNote ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.availabilityNote}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save profile
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

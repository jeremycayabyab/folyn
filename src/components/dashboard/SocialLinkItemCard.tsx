'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { SocialLinkRow } from '@/db/schema';
import { SectionItemControls } from '@/components/dashboard/SectionItemControls';
import { SocialLinkForm } from '@/components/dashboard/SocialLinkForm';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getDefaultSocialPlatformLabel } from '@/lib/validation/social-link';
import {
  deleteSocialLinkAction,
  reorderSocialLinkAction,
} from '@/server/actions/social-links.actions';

interface SocialLinkItemCardProps {
  link: SocialLinkRow;
  isFirst: boolean;
  isLast: boolean;
}

export function SocialLinkItemCard({
  link,
  isFirst,
  isLast,
}: SocialLinkItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Social Link</CardTitle>
          <CardDescription>Update {link.label}</CardDescription>
        </CardHeader>
        <CardContent>
          <SocialLinkForm
            mode="edit"
            initialLink={link}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  const isMailto = link.url.startsWith('mailto:');
  const platformLabel = getDefaultSocialPlatformLabel(link.platform);
  const showPlatformBadge =
    link.platform !== 'custom' &&
    link.label.trim().toLowerCase() !== platformLabel.toLowerCase() &&
    link.label.trim().toLowerCase() !== link.platform.toLowerCase();

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold tracking-tight">{link.label}</span>
            {showPlatformBadge ? (
              <Badge variant="secondary" className="text-[11px]">
                {platformLabel}
              </Badge>
            ) : null}
          </div>
          <a
            href={link.url}
            target={isMailto ? undefined : '_blank'}
            rel={isMailto ? undefined : 'noopener noreferrer'}
            className="inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            <span className="truncate">{link.url}</span>
            {!isMailto ? <ExternalLink className="size-3 shrink-0" /> : null}
          </a>
        </div>

        <SectionItemControls
          itemId={link.id}
          idFieldName="socialLinkId"
          itemLabel={link.label}
          isFirst={isFirst}
          isLast={isLast}
          reorderAction={reorderSocialLinkAction}
          deleteAction={deleteSocialLinkAction}
          onEdit={() => setIsEditing(true)}
        />
      </CardContent>
    </Card>
  );
}

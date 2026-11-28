'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { CertificationRow } from '@/db/schema';
import { CertificationForm } from '@/components/dashboard/CertificationForm';
import { SectionItemControls } from '@/components/dashboard/SectionItemControls';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  deleteCertificationAction,
  reorderCertificationAction,
} from '@/server/actions/certifications.actions';

interface CertificationItemCardProps {
  certification: CertificationRow;
  isFirst: boolean;
  isLast: boolean;
}

export function CertificationItemCard({
  certification,
  isFirst,
  isLast,
}: CertificationItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Certification</CardTitle>
          <CardDescription>
            Update {certification.name} from {certification.issuer}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CertificationForm
            mode="edit"
            initialCertification={certification}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold tracking-tight">
              {certification.name}
            </h3>
            <span className="text-sm text-muted-foreground">·</span>
            <span className="text-sm font-medium">{certification.issuer}</span>
            {certification.credentialId ? (
              <Badge variant="outline" className="font-mono text-[11px]">
                ID: {certification.credentialId}
              </Badge>
            ) : null}
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            Issued {certification.issueDate}
            {certification.expirationDate
              ? ` · Expires ${certification.expirationDate}`
              : ''}
          </p>

          {certification.credentialUrl ? (
            <div className="pt-0.5 text-xs">
              <a
                href={certification.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
              >
                Verify credential
                <ExternalLink className="size-3" />
              </a>
            </div>
          ) : null}
        </div>

        <SectionItemControls
          itemId={certification.id}
          idFieldName="certificationId"
          itemLabel={`${certification.name} by ${certification.issuer}`}
          isFirst={isFirst}
          isLast={isLast}
          reorderAction={reorderCertificationAction}
          deleteAction={deleteCertificationAction}
          onEdit={() => setIsEditing(true)}
        />
      </CardContent>
    </Card>
  );
}

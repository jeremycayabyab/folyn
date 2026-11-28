'use client';

import { useActionState, useRef } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import type { CertificationRow } from '@/db/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CertificationActionState } from '@/lib/validation/certification';
import {
  createCertificationAction,
  updateCertificationAction,
} from '@/server/actions/certifications.actions';

interface CertificationFormProps {
  mode: 'create' | 'edit';
  initialCertification?: CertificationRow;
  onCancel?: () => void;
  onSuccess?: () => void;
}

const INITIAL_STATE: CertificationActionState = {};

export function CertificationForm({
  mode,
  initialCertification,
  onCancel,
  onSuccess,
}: CertificationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState<
    CertificationActionState,
    FormData
  >(async (prevState, formData) => {
    const result =
      mode === 'create'
        ? await createCertificationAction(prevState, formData)
        : await updateCertificationAction(prevState, formData);

    if (result.success) {
      if (mode === 'create') {
        formRef.current?.reset();
      } else {
        onSuccess?.();
      }
    }

    return result;
  }, INITIAL_STATE);

  const idPrefix = initialCertification
    ? `cert-${initialCertification.id}`
    : 'new-cert';

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {mode === 'edit' && initialCertification ? (
        <input
          type="hidden"
          name="certificationId"
          value={initialCertification.id}
        />
      ) : null}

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
          <Label htmlFor={`${idPrefix}-name`}>Certification Name</Label>
          <Input
            id={`${idPrefix}-name`}
            name="name"
            defaultValue={initialCertification?.name ?? ''}
            placeholder="AWS Certified Solutions Architect"
            maxLength={140}
            required
          />
          {state.fieldErrors?.name ? (
            <p className="text-xs text-destructive">{state.fieldErrors.name}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-issuer`}>Issuing Organization</Label>
          <Input
            id={`${idPrefix}-issuer`}
            name="issuer"
            defaultValue={initialCertification?.issuer ?? ''}
            placeholder="Amazon Web Services"
            maxLength={120}
            required
          />
          {state.fieldErrors?.issuer ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.issuer}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-issue-date`}>Issue date</Label>
          <Input
            id={`${idPrefix}-issue-date`}
            name="issueDate"
            type="date"
            defaultValue={initialCertification?.issueDate ?? ''}
            required
          />
          {state.fieldErrors?.issueDate ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.issueDate}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-expiration-date`}>
            Expiration date (optional)
          </Label>
          <Input
            id={`${idPrefix}-expiration-date`}
            name="expirationDate"
            type="date"
            defaultValue={initialCertification?.expirationDate ?? ''}
          />
          {state.fieldErrors?.expirationDate ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.expirationDate}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-credential-id`}>
            Credential ID (optional)
          </Label>
          <Input
            id={`${idPrefix}-credential-id`}
            name="credentialId"
            defaultValue={initialCertification?.credentialId ?? ''}
            placeholder="AWS-SAA-123456"
            maxLength={100}
          />
          {state.fieldErrors?.credentialId ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.credentialId}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-credential-url`}>
            Verification URL (optional)
          </Label>
          <Input
            id={`${idPrefix}-credential-url`}
            name="credentialUrl"
            type="url"
            defaultValue={initialCertification?.credentialUrl ?? ''}
            placeholder="https://www.credly.com/badges/..."
          />
          {state.fieldErrors?.credentialUrl ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.credentialUrl}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            <X className="size-3.5" />
            Cancel
          </Button>
        ) : null}

        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              {mode === 'create' ? 'Adding...' : 'Saving...'}
            </>
          ) : mode === 'create' ? (
            <>
              <Plus className="size-3.5" />
              Add certification
            </>
          ) : (
            <>
              <Save className="size-3.5" />
              Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

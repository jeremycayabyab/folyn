import { z } from 'zod';
import {
  isValidIsoDate,
  optionalHttpUrlSchema,
  optionalIsoDateSchema,
} from '@/lib/validation/common';

export const certificationFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Certification name is required.')
      .max(140, 'Certification name must be 140 characters or fewer.'),
    issuer: z
      .string()
      .trim()
      .min(1, 'Issuing organization is required.')
      .max(120, 'Issuer must be 120 characters or fewer.'),
    issueDate: z
      .string()
      .trim()
      .min(1, 'Issue date is required.')
      .refine(isValidIsoDate, 'Enter a valid issue date (YYYY-MM-DD).'),
    expirationDate: optionalIsoDateSchema,
    credentialId: z
      .string()
      .trim()
      .max(100, 'Credential ID must be 100 characters or fewer.')
      .default(''),
    credentialUrl: optionalHttpUrlSchema,
  })
  .superRefine((data, ctx) => {
    if (data.expirationDate && data.expirationDate < data.issueDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['expirationDate'],
        message: 'Expiration date cannot be earlier than issue date.',
      });
    }
  });

export const certificationIdSchema = z
  .string()
  .uuid('Invalid certification ID.');

export const reorderCertificationSchema = z.object({
  certificationId: certificationIdSchema,
  direction: z.enum(['up', 'down']),
});

export type CertificationFormInput = z.infer<typeof certificationFormSchema>;

export type CertificationFieldName =
  | 'name'
  | 'issuer'
  | 'issueDate'
  | 'expirationDate'
  | 'credentialId'
  | 'credentialUrl';

export interface CertificationActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<CertificationFieldName, string>>;
}

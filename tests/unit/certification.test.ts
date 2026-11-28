import { describe, expect, it } from 'vitest';
import {
  certificationFormSchema,
  reorderCertificationSchema,
} from '@/lib/validation/certification';

describe('Certification validation', () => {
  it('accepts valid credentials and normalizes blank optional fields', () => {
    const parsed = certificationFormSchema.safeParse({
      name: '  AWS Certified Solutions Architect ',
      issuer: '  Amazon Web Services ',
      issueDate: '2025-03-15',
      expirationDate: '',
      credentialId: '  AWS-12345 ',
      credentialUrl: 'https://www.credly.com/badges/123',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('AWS Certified Solutions Architect');
      expect(parsed.data.issuer).toBe('Amazon Web Services');
      expect(parsed.data.expirationDate).toBeNull();
      expect(parsed.data.credentialId).toBe('AWS-12345');
    }
  });

  it('rejects expirationDate earlier than issueDate and unsafe credentialUrl', () => {
    expect(
      certificationFormSchema.safeParse({
        name: 'CKA',
        issuer: 'CNCF',
        issueDate: '2025-05-01',
        expirationDate: '2024-05-01',
        credentialId: '',
        credentialUrl: '',
      }).success,
    ).toBe(false);

    expect(
      certificationFormSchema.safeParse({
        name: 'CKA',
        issuer: 'CNCF',
        issueDate: '2025-05-01',
        expirationDate: '',
        credentialId: '',
        credentialUrl: 'data:text/html,<script>',
      }).success,
    ).toBe(false);
  });

  it('validates reorderCertificationSchema', () => {
    expect(
      reorderCertificationSchema.safeParse({
        certificationId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'down',
      }).success,
    ).toBe(true);

    expect(
      reorderCertificationSchema.safeParse({
        certificationId: 'not-a-uuid',
        direction: 'up',
      }).success,
    ).toBe(false);
  });
});

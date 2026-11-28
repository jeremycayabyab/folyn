import { describe, expect, it } from 'vitest';
import {
  educationFormSchema,
  reorderEducationSchema,
} from '@/lib/validation/education';

describe('Education validation', () => {
  it('normalizes valid input and clears endDate when isCurrent is true', () => {
    const parsed = educationFormSchema.safeParse({
      institution: '  University of the Philippines ',
      degree: '  B.S. Computer Science ',
      fieldOfStudy: ' Systems Engineering ',
      location: 'Diliman, QC',
      institutionUrl: 'https://up.edu.ph',
      startDate: '2022-08-01',
      endDate: '2026-06-01',
      isCurrent: true,
      gpaOrHonors: 'Magna Cum Laude',
      description: 'Distributed systems coursework.',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.institution).toBe('University of the Philippines');
      expect(parsed.data.degree).toBe('B.S. Computer Science');
      expect(parsed.data.fieldOfStudy).toBe('Systems Engineering');
      expect(parsed.data.endDate).toBeNull();
    }
  });

  it('rejects endDate earlier than startDate and unsafe institutionUrl', () => {
    expect(
      educationFormSchema.safeParse({
        institution: 'State University',
        degree: 'B.S. CS',
        fieldOfStudy: '',
        location: '',
        institutionUrl: '',
        startDate: '2025-06-01',
        endDate: '2024-01-01',
        isCurrent: false,
        gpaOrHonors: '',
        description: '',
      }).success,
    ).toBe(false);

    expect(
      educationFormSchema.safeParse({
        institution: 'State University',
        degree: 'B.S. CS',
        fieldOfStudy: '',
        location: '',
        institutionUrl: 'javascript:alert(1)',
        startDate: '2024-01-01',
        endDate: '',
        isCurrent: true,
        gpaOrHonors: '',
        description: '',
      }).success,
    ).toBe(false);
  });

  it('validates reorderEducationSchema', () => {
    expect(
      reorderEducationSchema.safeParse({
        educationId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'up',
      }).success,
    ).toBe(true);

    expect(
      reorderEducationSchema.safeParse({
        educationId: 'invalid',
        direction: 'down',
      }).success,
    ).toBe(false);
  });
});

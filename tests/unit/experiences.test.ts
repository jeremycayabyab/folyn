import { describe, expect, it } from 'vitest';
import {
  experienceFormSchema,
  isValidIsoDate,
  reorderExperienceSchema,
} from '@/lib/validation/experience';

describe('Experience validation', () => {
  it('validates ISO calendar dates accurately', () => {
    expect(isValidIsoDate('2025-05-01')).toBe(true);
    expect(isValidIsoDate('2025-02-31')).toBe(false);
    expect(isValidIsoDate('05/01/2025')).toBe(false);
  });

  it('normalizes endDate to null when isCurrent is true', () => {
    const parsed = experienceFormSchema.safeParse({
      company: '  Acme Corp ',
      role: '  Senior Engineer ',
      location: 'Remote',
      companyUrl: 'https://acme.example.com',
      startDate: '2024-01-01',
      endDate: '2025-01-01',
      isCurrent: true,
      description: 'Built core platform.',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.company).toBe('Acme Corp');
      expect(parsed.data.role).toBe('Senior Engineer');
      expect(parsed.data.endDate).toBeNull();
    }
  });

  it('rejects endDate earlier than startDate and unsafe companyUrl', () => {
    expect(
      experienceFormSchema.safeParse({
        company: 'Acme',
        role: 'Engineer',
        location: '',
        companyUrl: '',
        startDate: '2025-06-01',
        endDate: '2024-01-01',
        isCurrent: false,
        description: '',
      }).success,
    ).toBe(false);

    expect(
      experienceFormSchema.safeParse({
        company: 'Acme',
        role: 'Engineer',
        location: '',
        companyUrl: 'javascript:alert(1)',
        startDate: '2024-01-01',
        endDate: '',
        isCurrent: true,
        description: '',
      }).success,
    ).toBe(false);
  });

  it('validates reorderExperienceSchema', () => {
    expect(
      reorderExperienceSchema.safeParse({
        experienceId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'down',
      }).success,
    ).toBe(true);

    expect(
      reorderExperienceSchema.safeParse({
        experienceId: 'invalid',
        direction: 'up',
      }).success,
    ).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  experienceFormSchema,
  isValidIsoDate,
  MAX_EXPERIENCE_HIGHLIGHT_LENGTH,
  MAX_EXPERIENCE_HIGHLIGHTS,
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

  it('trims, strips empty rows, and enforces highlight limits', () => {
    const parsed = experienceFormSchema.safeParse({
      company: 'Acme',
      role: 'Engineer',
      location: '',
      companyUrl: '',
      startDate: '2024-01-01',
      endDate: '',
      isCurrent: true,
      description: '',
      highlights: ['  Led TypeScript migration  ', '   ', 'Cut latency by 40%'],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.highlights).toEqual([
        'Led TypeScript migration',
        'Cut latency by 40%',
      ]);
    }

    expect(
      experienceFormSchema.safeParse({
        company: 'Acme',
        role: 'Engineer',
        location: '',
        companyUrl: '',
        startDate: '2024-01-01',
        endDate: '',
        isCurrent: true,
        description: '',
        highlights: Array.from(
          { length: MAX_EXPERIENCE_HIGHLIGHTS + 1 },
          (_, i) => `Bullet ${i + 1}`,
        ),
      }).success,
    ).toBe(false);

    expect(
      experienceFormSchema.safeParse({
        company: 'Acme',
        role: 'Engineer',
        location: '',
        companyUrl: '',
        startDate: '2024-01-01',
        endDate: '',
        isCurrent: true,
        description: '',
        highlights: ['x'.repeat(MAX_EXPERIENCE_HIGHLIGHT_LENGTH + 1)],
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

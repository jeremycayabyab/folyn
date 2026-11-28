import { describe, expect, it } from 'vitest';
import { reorderSkillSchema, skillFormSchema } from '@/lib/validation/skill';

describe('Skill validation', () => {
  it('defaults blank category to General and trims skill names', () => {
    const parsed = skillFormSchema.safeParse({
      name: '  TypeScript  ',
      category: '   ',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('TypeScript');
      expect(parsed.data.category).toBe('General');
    }
  });

  it('rejects empty or overly long skill names', () => {
    expect(
      skillFormSchema.safeParse({
        name: '   ',
        category: 'Database',
      }).success,
    ).toBe(false);

    expect(
      skillFormSchema.safeParse({
        name: 'a'.repeat(61),
        category: 'Database',
      }).success,
    ).toBe(false);
  });

  it('validates reorderSkillSchema', () => {
    expect(
      reorderSkillSchema.safeParse({
        skillId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'up',
      }).success,
    ).toBe(true);

    expect(
      reorderSkillSchema.safeParse({
        skillId: 'bad',
        direction: 'up',
      }).success,
    ).toBe(false);
  });
});

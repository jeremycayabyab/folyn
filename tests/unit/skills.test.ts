import { describe, expect, it } from 'vitest';
import { reorderSkillSchema, skillFormSchema } from '@/lib/validation/skill';

describe('Skill validation', () => {
  it('defaults blank category to General and blank proficiency to null', () => {
    const parsed = skillFormSchema.safeParse({
      name: '  TypeScript  ',
      category: '   ',
      proficiency: '',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('TypeScript');
      expect(parsed.data.category).toBe('General');
      expect(parsed.data.proficiency).toBeNull();
    }
  });

  it('accepts valid proficiency levels and rejects invalid ones', () => {
    const valid = skillFormSchema.safeParse({
      name: 'PostgreSQL',
      category: 'Database',
      proficiency: 'core',
    });
    expect(valid.success).toBe(true);

    const invalid = skillFormSchema.safeParse({
      name: 'PostgreSQL',
      category: 'Database',
      proficiency: 'wizard',
    });
    expect(invalid.success).toBe(false);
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

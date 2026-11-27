import { describe, expect, it } from 'vitest';
import {
  isReservedSlug,
  normalizeUsernameSlug,
} from '@/lib/tenancy/reserved-slugs';
import {
  getPublicPortfolioPath,
  resolveTenantFromPathParam,
} from '@/lib/tenancy/resolver';
import { claimSlugSchema, usernameSlugSchema } from '@/lib/validation/slug';
import { parsePostgresUniqueViolation } from '@/server/repositories/tenants.repo';

describe('Reserved slugs & username validation', () => {
  it('blocks reserved system routes case-insensitively', () => {
    expect(isReservedSlug('admin')).toBe(true);
    expect(isReservedSlug('API')).toBe(true);
    expect(isReservedSlug(' dashboard ')).toBe(true);
    expect(isReservedSlug('u')).toBe(true);
    expect(isReservedSlug('login')).toBe(true);
    expect(isReservedSlug('jane-doe')).toBe(false);
  });

  it('normalizes and validates valid username slugs', () => {
    expect(normalizeUsernameSlug('  Jane-Doe  ')).toBe('jane-doe');
    const parsed = usernameSlugSchema.safeParse('  Jane-Doe-99 ');
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toBe('jane-doe-99');
    }
  });

  it('rejects malformed, short, long, double-hyphen, and reserved slugs', () => {
    const invalid = [
      'ab',
      'a'.repeat(31),
      '-alice',
      'alice-',
      'alice--bob',
      'alice_bob',
      'alice bob',
      'admin',
      'dashboard',
      'api',
    ];

    for (const candidate of invalid) {
      expect(usernameSlugSchema.safeParse(candidate).success).toBe(false);
    }
  });

  it('validates claimSlugSchema with optional displayName', () => {
    const valid = claimSlugSchema.safeParse({
      username: 'Alice-Dev',
      displayName: '  Alice Builder ',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.username).toBe('alice-dev');
      expect(valid.data.displayName).toBe('Alice Builder');
    }

    const tooLongName = claimSlugSchema.safeParse({
      username: 'alice-dev',
      displayName: 'a'.repeat(101),
    });
    expect(tooLongName.success).toBe(false);
  });
});

describe('Tenant resolver', () => {
  it('resolves valid path params and rejects invalid or reserved ones', () => {
    expect(resolveTenantFromPathParam('Alice-Dev')).toEqual({
      username: 'alice-dev',
      source: 'path',
    });
    expect(resolveTenantFromPathParam('admin')).toBeNull();
    expect(resolveTenantFromPathParam('bad--slug')).toBeNull();
    expect(getPublicPortfolioPath('Alice-Dev')).toBe('/u/alice-dev');
  });
});

describe('PostgreSQL unique violation parser', () => {
  it('detects direct and Drizzle-wrapped 23505 unique constraint errors', () => {
    expect(
      parsePostgresUniqueViolation({
        code: '23505',
        constraint_name: 'tenants_username_unique',
      }),
    ).toEqual({
      isUnique: true,
      constraint: 'tenants_username_unique',
    });

    expect(
      parsePostgresUniqueViolation({
        message: 'Failed query',
        cause: {
          code: '23505',
          constraint: 'tenants_user_id_unique',
        },
      }),
    ).toEqual({
      isUnique: true,
      constraint: 'tenants_user_id_unique',
    });

    expect(parsePostgresUniqueViolation(new Error('network error'))).toEqual({
      isUnique: false,
    });
  });
});

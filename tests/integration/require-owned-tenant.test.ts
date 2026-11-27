import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TenantRow } from '@/db/schema';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  resetTestDb,
  seedTwoTenants,
  setupTestDb,
  teardownTestDb,
  USER_A_ID,
  USER_B_ID,
} from './helpers/test-db';

const { getUserMock, redirectMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  redirectMock: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock('@/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db')>();
  const helpers = await import('./helpers/db-instance');
  return { ...actual, getDb: () => helpers.getTestDb() };
});

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { getUser: getUserMock },
  }),
}));

vi.mock('next/navigation', () => ({
  redirect: redirectMock,
}));

function mockSessionUser(id: string | null): void {
  getUserMock.mockResolvedValue({
    data: { user: id ? { id, email: `${id}@example.com` } : null },
  });
}

let tenantA: TenantRow;
let tenantB: TenantRow;

beforeAll(async () => {
  await setupTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

beforeEach(async () => {
  vi.clearAllMocks();
  await resetTestDb();
  ({ tenantA, tenantB } = await seedTwoTenants());
});

describe('requireOwnedTenant() — server-derived tenant boundary', () => {
  it('redirects unauthenticated requests to /login with a safe next path', async () => {
    mockSessionUser(null);

    await expect(
      requireOwnedTenant({ nextPath: '/dashboard/projects' }),
    ).rejects.toThrow('NEXT_REDIRECT:/login?next=%2Fdashboard%2Fprojects');
  });

  it('rejects open-redirect next paths', async () => {
    mockSessionUser(null);

    await expect(
      requireOwnedTenant({ nextPath: '//evil.example/phish' }),
    ).rejects.toThrow('NEXT_REDIRECT:/login?next=%2Fdashboard');
  });

  it('redirects authenticated users without a tenant to /onboarding', async () => {
    mockSessionUser('cccccccc-cccc-4ccc-8ccc-cccccccccccc');

    await expect(requireOwnedTenant()).rejects.toThrow(
      'NEXT_REDIRECT:/onboarding',
    );
  });

  it("derives each user's own tenant strictly from the session user id", async () => {
    mockSessionUser(USER_A_ID);
    const ctxA = await requireOwnedTenant();
    expect(ctxA.tenant.id).toBe(tenantA.id);
    expect(ctxA.tenant.userId).toBe(USER_A_ID);

    mockSessionUser(USER_B_ID);
    const ctxB = await requireOwnedTenant();
    expect(ctxB.tenant.id).toBe(tenantB.id);
    expect(ctxB.tenant.id).not.toBe(tenantA.id);
  });
});

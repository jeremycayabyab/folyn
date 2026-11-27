import type { Database } from '@/db';
import type { TenantRow } from '@/db/schema';
import {
  createTenant,
  setTenantPublishState,
} from '@/server/repositories/tenants.repo';
import { getTestDb } from './db-instance';

export {
  getTestDb,
  resetTestDb,
  setupTestDb,
  teardownTestDb,
} from './db-instance';

export const USER_A_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
export const USER_B_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

export interface SeededTenants {
  tenantA: TenantRow;
  tenantB: TenantRow;
}

/** Seeds Tenant A (published) and Tenant B (draft) owned by distinct users. */
export async function seedTwoTenants(
  database: Database = getTestDb(),
): Promise<SeededTenants> {
  const createdA = await createTenant(
    { userId: USER_A_ID, username: 'alice-dev', displayName: 'Alice' },
    database,
  );
  const createdB = await createTenant(
    { userId: USER_B_ID, username: 'bob-builder', displayName: 'Bob' },
    database,
  );

  const publishedA = await setTenantPublishState(
    createdA.id,
    USER_A_ID,
    true,
    database,
  );
  if (!publishedA) {
    throw new Error('Failed to publish seeded Tenant A.');
  }

  return { tenantA: publishedA, tenantB: createdB };
}

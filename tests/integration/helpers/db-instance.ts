import { readFileSync } from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import type { Database } from '@/db';
import * as schema from '@/db/schema';

/**
 * In-process PostgreSQL (PGlite / WASM) used for tenant-isolation integration tests.
 * Runs the real Drizzle migration SQL so tests exercise the exact production schema,
 * constraints, and indexes — with zero network access and zero cost.
 *
 * RLS policies (`0001_rls_policies.sql`) depend on Supabase's `auth` schema and are
 * intentionally skipped: the app's primary boundary is `requireOwnedTenant()` +
 * tenant-scoped repository queries, which is exactly what these tests prove.
 *
 * IMPORTANT: This module must NOT import repositories or anything that imports `@/db`,
 * because `vi.mock('@/db', ...)` factories import it to redirect `getDb()` here.
 */
const MIGRATION_FILE = path.resolve(
  __dirname,
  '../../../src/db/migrations/0000_init_schema.sql',
);

let client: PGlite | null = null;
let db: Database | null = null;

export async function setupTestDb(): Promise<Database> {
  if (db) {
    return db;
  }

  client = new PGlite();
  const migrationSql = readFileSync(MIGRATION_FILE, 'utf8');
  for (const statement of migrationSql.split('--> statement-breakpoint')) {
    const trimmed = statement.trim();
    if (trimmed) {
      await client.exec(trimmed);
    }
  }

  // PGlite's Drizzle driver shares the same query-builder API as postgres-js,
  // so repositories accept it through the `db` parameter unchanged.
  db = drizzle(client, { schema }) as unknown as Database;
  return db;
}

/** Returns the active test database (call `setupTestDb()` in `beforeAll` first). */
export function getTestDb(): Database {
  if (!db) {
    throw new Error('Test database not initialized. Call setupTestDb() first.');
  }
  return db;
}

export async function resetTestDb(): Promise<void> {
  if (!client) return;
  await client.exec('TRUNCATE TABLE tenants CASCADE;');
}

export async function teardownTestDb(): Promise<void> {
  if (client) {
    await client.close();
  }
  client = null;
  db = null;
}

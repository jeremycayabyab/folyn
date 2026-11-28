import { sql } from 'drizzle-orm';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres, { type Sql } from 'postgres';
import { getDatabaseUrl, hasDatabaseUrl } from '@/lib/env';
import * as schema from './schema';

export type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  __folynPgClient?: Sql;
  __folynDb?: Database;
};

export const PG_POOL_OPTIONS = {
  prepare: false,
  max: 10,
  max_pipeline: 1,
  idle_timeout: 20,
  connect_timeout: 10,
} as const;

/**
 * Returns a lazy Drizzle ORM instance backed by Supabase's Transaction Pooler.
 * `prepare: false` and `max_pipeline: 1` are required when connecting through
 * Supavisor/PgBouncer in transaction mode so concurrent `Promise.all` queries
 * never pipeline onto a single pooled socket and stall.
 * Always caches the singleton on `globalThis` (dev & prod) to avoid pool exhaustion.
 */
export function getDb(): Database {
  if (!globalForDb.__folynDb) {
    const client =
      globalForDb.__folynPgClient ??
      postgres(getDatabaseUrl(), PG_POOL_OPTIONS);

    const db = drizzle(client, { schema });
    globalForDb.__folynPgClient = client;
    globalForDb.__folynDb = db;

    return db;
  }

  return globalForDb.__folynDb;
}

export { hasDatabaseUrl };

/**
 * Executes a lightweight read-only probe to verify database connectivity.
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    return false;
  }

  try {
    const db = getDb();
    await db.execute(sql`select 1`);
    return true;
  } catch {
    return false;
  }
}

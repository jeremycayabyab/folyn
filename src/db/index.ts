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

/**
 * Returns a lazy Drizzle ORM instance backed by Supabase's Transaction Pooler.
 * `prepare: false` is required when connecting through PgBouncer in transaction mode.
 */
export function getDb(): Database {
  if (!globalForDb.__folynDb) {
    const client =
      globalForDb.__folynPgClient ??
      postgres(getDatabaseUrl(), {
        prepare: false,
      });

    const db = drizzle(client, { schema });

    if (process.env.NODE_ENV !== 'production') {
      globalForDb.__folynPgClient = client;
      globalForDb.__folynDb = db;
    }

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

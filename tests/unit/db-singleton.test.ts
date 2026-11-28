import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { postgresMock, drizzleMock } = vi.hoisted(() => {
  const clientSymbol = { mockClient: true };
  return {
    postgresMock: vi.fn(() => clientSymbol),
    drizzleMock: vi.fn((client: unknown) => ({
      mockDb: true,
      client,
      execute: vi.fn(),
    })),
  };
});

vi.mock('postgres', () => ({
  default: postgresMock,
}));

vi.mock('drizzle-orm/postgres-js', () => ({
  drizzle: drizzleMock,
}));

const globalForDb = globalThis as unknown as {
  __folynPgClient?: unknown;
  __folynDb?: unknown;
};

function clearDbGlobals(): void {
  delete globalForDb.__folynPgClient;
  delete globalForDb.__folynDb;
}

describe('getDb() production singleton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    clearDbGlobals();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    clearDbGlobals();
  });

  it('reuses the Postgres pool and Drizzle instance in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgresql://user:pass@localhost:6543/postgres');

    const { getDb, PG_POOL_OPTIONS } = await import('@/db');

    const first = getDb();
    const second = getDb();

    expect(first).toBe(second);
    expect(postgresMock).toHaveBeenCalledTimes(1);
    expect(postgresMock).toHaveBeenCalledWith(
      'postgresql://user:pass@localhost:6543/postgres',
      PG_POOL_OPTIONS,
    );
    expect(PG_POOL_OPTIONS).toEqual({
      prepare: false,
      max: 10,
      max_pipeline: 1,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    expect(drizzleMock).toHaveBeenCalledTimes(1);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkDatabaseConnection } from '@/db';
import { GET } from '@/app/api/health/route';

vi.mock('@/db', () => ({
  checkDatabaseConnection: vi.fn(),
}));

const mockedCheckDb = vi.mocked(checkDatabaseConnection);

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    mockedCheckDb.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns 200 with database=not_configured when DATABASE_URL is absent', async () => {
    vi.stubEnv('DATABASE_URL', '');

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body.status).toBe('ok');
    expect(body.database).toBe('not_configured');
    expect(typeof body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(String(body.timestamp)))).toBe(false);
    expect(mockedCheckDb).not.toHaveBeenCalled();
  });

  it('returns 200 with database=connected when SELECT 1 succeeds', async () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://user:pass@localhost:6543/postgres');
    mockedCheckDb.mockResolvedValue(true);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body.status).toBe('ok');
    expect(body.database).toBe('connected');

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('DATABASE_URL');
    expect(serialized).not.toContain('postgresql://');
  });

  it('returns 503 with status=degraded when database is unreachable', async () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://user:pass@localhost:6543/postgres');
    mockedCheckDb.mockResolvedValue(false);

    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body.status).toBe('degraded');
    expect(body.database).toBe('unreachable');

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('postgresql://');
    expect(serialized).not.toContain('pass');
  });
});

import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/health/route';

describe('GET /api/health', () => {
  it('returns 200 with safe health payload and no-store cache headers', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body.status).toBe('ok');
    expect(body.database).toBe('not_configured');
    expect(typeof body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(String(body.timestamp)))).toBe(false);

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain('DATABASE_URL');
    expect(serialized).not.toContain('postgresql://');
    expect(serialized).not.toContain('SUPABASE');
  });
});

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(__dirname, '../..');

describe('CI & Vercel cron configuration', () => {
  it('configures Vercel Hobby cron and pins functions to sin1 (Singapore)', () => {
    const raw = readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8');
    const parsed = JSON.parse(raw) as {
      regions?: string[];
      crons?: Array<{ path?: string; schedule?: string }>;
    };

    expect(parsed.regions).toEqual(['sin1']);
    expect(parsed.crons).toEqual([
      {
        path: '/api/health',
        schedule: '0 0 */4 * *',
      },
    ]);
  });

  it('configures GitHub Actions CI to run typecheck, lint, test, build, and E2E', () => {
    const workflow = readFileSync(
      path.join(ROOT_DIR, '.github/workflows/ci.yml'),
      'utf8',
    );

    expect(workflow).toContain('pnpm install --frozen-lockfile');
    expect(workflow).toContain('pnpm next typegen');
    expect(workflow).toContain('pnpm typecheck');
    expect(workflow).toContain('pnpm lint');
    expect(workflow).toContain('pnpm test');
    expect(workflow).toContain('pnpm build');
    expect(workflow).toContain('pnpm exec playwright install --with-deps chromium');
    expect(workflow).toContain('pnpm test:e2e');
  });
});

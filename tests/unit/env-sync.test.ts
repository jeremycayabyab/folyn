import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = path.resolve(__dirname, '../..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const ENV_EXAMPLE_PATH = path.join(ROOT_DIR, '.env.example');
const PROGRESS_DOC_PATH = path.join(ROOT_DIR, 'docs/PROGRESS.md');

const PLATFORM_ENV_ALLOWLIST = new Set(['NODE_ENV', 'VERCEL_URL', 'CI']);

function parseEnvExampleKeys(content: string): string[] {
  const keys: string[] = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const match = /^([A-Z0-9_]+)=/.exec(trimmed);
    if (match?.[1]) {
      keys.push(match[1]);
    }
  }
  return keys;
}

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractReferencedEnvKeys(files: string[]): Set<string> {
  const keys = new Set<string>();
  const pattern = /process\.env\.([A-Z0-9_]+)/g;
  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(content)) !== null) {
      if (match[1] && !PLATFORM_ENV_ALLOWLIST.has(match[1])) {
        keys.add(match[1]);
      }
    }
  }
  return keys;
}

describe('Environment & handoff doc synchronization', () => {
  it('documents every app env var referenced in src/ inside .env.example', () => {
    const envExampleKeys = new Set(
      parseEnvExampleKeys(readFileSync(ENV_EXAMPLE_PATH, 'utf8')),
    );
    const referencedKeys = extractReferencedEnvKeys(collectSourceFiles(SRC_DIR));

    expect(envExampleKeys.size).toBeGreaterThan(0);

    for (const key of referencedKeys) {
      expect(
        envExampleKeys.has(key),
        `Env var "${key}" is referenced in src/ but missing from .env.example`,
      ).toBe(true);
    }
  });

  it('keeps docs/PROGRESS.md aligned with .env.example and fresh-machine setup steps', () => {
    const envExampleKeys = parseEnvExampleKeys(
      readFileSync(ENV_EXAMPLE_PATH, 'utf8'),
    );
    const progressDoc = readFileSync(PROGRESS_DOC_PATH, 'utf8');

    for (const key of envExampleKeys) {
      expect(
        progressDoc.includes(key),
        `Env var "${key}" in .env.example must be documented in docs/PROGRESS.md`,
      ).toBe(true);
    }

    expect(progressDoc).toContain('pnpm exec playwright install chromium');
    expect(progressDoc).toContain('pnpm test:e2e');
    expect(progressDoc).not.toContain('NEXT_PUBLIC_SITE_URL');

    const nextUpMatches = progressDoc.match(/\|\s*\*\*Next Up\*\*\s*\|/g) ?? [];
    expect(nextUpMatches.length).toBeLessThanOrEqual(1);
  });
});

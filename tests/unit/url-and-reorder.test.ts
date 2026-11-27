import { describe, expect, it } from 'vitest';
import { isSafeHttpUrl, isSafeLinkUrl, sanitizeUrl } from '@/lib/utils/url';
import {
  isReservedSlug,
  USERNAME_SLUG_REGEX,
} from '@/lib/tenancy/reserved-slugs';
import { swapOrderedItems } from '@/server/repositories/reorder-helper';

describe('sanitizeUrl', () => {
  it('allows http and https URLs and normalizes them', () => {
    expect(sanitizeUrl('  https://example.com  ')).toBe('https://example.com/');
    expect(sanitizeUrl('http://example.com/path?q=1')).toBe(
      'http://example.com/path?q=1',
    );
    expect(isSafeHttpUrl('https://github.com/alice')).toBe(true);
  });

  it('allows mailto only when explicitly enabled', () => {
    expect(sanitizeUrl('mailto:dev@example.com')).toBeNull();
    expect(sanitizeUrl('mailto:dev@example.com', { allowMailto: true })).toBe(
      'mailto:dev@example.com',
    );
    expect(isSafeLinkUrl('mailto:dev@example.com')).toBe(true);
    expect(isSafeHttpUrl('mailto:dev@example.com')).toBe(false);
  });

  it('blocks dangerous and malformed schemes', () => {
    const blocked = [
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      '  javascript:alert(document.cookie)',
      'data:text/html;base64,PHNjcmlwdD4=',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
      'ftp://example.com',
      '//example.com',
      'example.com',
      '',
      '   ',
    ];

    for (const candidate of blocked) {
      expect(sanitizeUrl(candidate, { allowMailto: true })).toBeNull();
    }
  });
});

describe('Username slug regex boundaries', () => {
  it('matches 3–30 character slugs that start and end alphanumerically', () => {
    expect(USERNAME_SLUG_REGEX.test('abc')).toBe(true);
    expect(USERNAME_SLUG_REGEX.test('a'.repeat(30))).toBe(true);
    expect(USERNAME_SLUG_REGEX.test('a-b')).toBe(true);
    expect(USERNAME_SLUG_REGEX.test('ab')).toBe(false);
    expect(USERNAME_SLUG_REGEX.test('a'.repeat(31))).toBe(false);
    expect(USERNAME_SLUG_REGEX.test('Abc')).toBe(false);
  });

  it('reserves core system routes', () => {
    for (const reserved of ['api', 'auth', 'dashboard', 'login', 'signup', 'onboarding', 'u']) {
      expect(isReservedSlug(reserved)).toBe(true);
    }
  });
});

describe('swapOrderedItems', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('swaps an item up or down without mutating the input', () => {
    expect(swapOrderedItems(items, 'b', 'up')?.map((i) => i.id)).toEqual([
      'b',
      'a',
      'c',
    ]);
    expect(swapOrderedItems(items, 'b', 'down')?.map((i) => i.id)).toEqual([
      'a',
      'c',
      'b',
    ]);
    expect(items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns null for out-of-bounds moves or unknown ids', () => {
    expect(swapOrderedItems(items, 'a', 'up')).toBeNull();
    expect(swapOrderedItems(items, 'c', 'down')).toBeNull();
    expect(swapOrderedItems(items, 'missing', 'up')).toBeNull();
  });
});

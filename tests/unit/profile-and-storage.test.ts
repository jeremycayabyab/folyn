import { describe, expect, it } from 'vitest';
import {
  buildUserAssetPath,
  MAX_ASSET_BYTES,
  validateImageFile,
} from '@/lib/supabase/storage';
import { isSafeHttpUrl, isSafeLinkUrl, sanitizeUrl } from '@/lib/utils/url';
import { updateProfileSchema } from '@/lib/validation/profile';

describe('URL sanitization', () => {
  it('allows https and http URLs and blocks unsafe schemes', () => {
    expect(sanitizeUrl('https://github.com/alice')).toBe(
      'https://github.com/alice',
    );
    expect(sanitizeUrl(' http://example.com/cv.pdf ')).toBe(
      'http://example.com/cv.pdf',
    );
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(
      false,
    );
    expect(isSafeHttpUrl('mailto:alice@example.com')).toBe(false);
  });

  it('allows mailto links only when explicitly enabled', () => {
    expect(isSafeLinkUrl('mailto:alice@example.com')).toBe(true);
    expect(isSafeLinkUrl('javascript:void(0)')).toBe(false);
  });
});

describe('Profile validation schema', () => {
  it('accepts valid profile data and normalizes blank optional fields to null', () => {
    const parsed = updateProfileSchema.safeParse({
      displayName: '  Jane Doe ',
      headline: '  Builder  ',
      bio: 'Shipping clean tools.',
      location: 'Remote',
      resumeUrl: '   ',
      contactEmail: '',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.displayName).toBe('Jane Doe');
      expect(parsed.data.headline).toBe('Builder');
      expect(parsed.data.resumeUrl).toBeNull();
      expect(parsed.data.contactEmail).toBeNull();
    }
  });

  it('rejects missing displayName, unsafe resumeUrl, and invalid email', () => {
    expect(
      updateProfileSchema.safeParse({
        displayName: '  ',
        headline: '',
        bio: '',
        location: '',
        resumeUrl: '',
        contactEmail: '',
      }).success,
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        displayName: 'Jane',
        headline: '',
        bio: '',
        location: '',
        resumeUrl: 'javascript:alert(1)',
        contactEmail: '',
      }).success,
    ).toBe(false);

    expect(
      updateProfileSchema.safeParse({
        displayName: 'Jane',
        headline: '',
        bio: '',
        location: '',
        resumeUrl: '',
        contactEmail: 'not-an-email',
      }).success,
    ).toBe(false);
  });
});

describe('Storage image validation & path isolation', () => {
  it('validates allowed image MIME types and 2 MB cap', () => {
    expect(validateImageFile({ size: 1024, type: 'image/png' })).toEqual({
      ok: true,
      extension: 'png',
    });
    expect(validateImageFile({ size: 2048, type: 'image/jpeg' })).toEqual({
      ok: true,
      extension: 'jpg',
    });
    expect(validateImageFile({ size: 0, type: 'image/webp' }).ok).toBe(false);
    expect(
      validateImageFile({ size: MAX_ASSET_BYTES + 1, type: 'image/webp' }).ok,
    ).toBe(false);
    expect(validateImageFile({ size: 1024, type: 'image/svg+xml' }).ok).toBe(
      false,
    );
  });

  it('scopes storage paths to {userId}/{folder}/... and blocks traversal', () => {
    expect(
      buildUserAssetPath('user-123', 'avatars', 'webp', 'abc-uuid'),
    ).toBe('user-123/avatars/abc-uuid.webp');

    expect(() =>
      buildUserAssetPath('../other-user', 'avatars', 'png'),
    ).toThrow();
    expect(() => buildUserAssetPath('a/b', 'projects', 'jpg')).toThrow();
  });
});

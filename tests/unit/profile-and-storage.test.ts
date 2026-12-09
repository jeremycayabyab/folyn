import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AVATAR_PRESETS,
  AVATAR_PRESET_CATEGORIES,
  sanitizeAvatarUrl,
} from '@/lib/portfolio/avatar-presets';
import {
  buildUserAssetPath,
  detectImageMimeFromBytes,
  extractOwnedAssetPath,
  isPdfMagicBytes,
  MAX_ASSET_BYTES,
  MAX_RESUME_BYTES,
  validateImageBytes,
  validateImageFile,
  validateResumeBytes,
  validateResumeFile,
} from '@/lib/supabase/storage';
import { isSafeHttpUrl, isSafeLinkUrl, sanitizeUrl } from '@/lib/utils/url';
import {
  selectAvatarPresetSchema,
  updateProfileSchema,
  updateResumeUrlSchema,
} from '@/lib/validation/profile';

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
      expect(parsed.data.availabilityStatus).toBeNull();
      expect(parsed.data.availabilityNote).toBe('');
    }
  });

  it('validates availabilityStatus and clears availabilityNote when hidden', () => {
    const withStatus = updateProfileSchema.safeParse({
      displayName: 'Jane Doe',
      headline: '',
      bio: '',
      location: '',
      resumeUrl: '',
      contactEmail: '',
      availabilityStatus: 'open_to_work',
      availabilityNote: '  Remote · Full-stack  ',
    });

    expect(withStatus.success).toBe(true);
    if (withStatus.success) {
      expect(withStatus.data.availabilityStatus).toBe('open_to_work');
      expect(withStatus.data.availabilityNote).toBe('Remote · Full-stack');
    }

    const hiddenStatus = updateProfileSchema.safeParse({
      displayName: 'Jane Doe',
      headline: '',
      bio: '',
      location: '',
      resumeUrl: '',
      contactEmail: '',
      availabilityStatus: '',
      availabilityNote: 'Should be cleared',
    });

    expect(hiddenStatus.success).toBe(true);
    if (hiddenStatus.success) {
      expect(hiddenStatus.data.availabilityStatus).toBeNull();
      expect(hiddenStatus.data.availabilityNote).toBe('');
    }

    expect(
      updateProfileSchema.safeParse({
        displayName: 'Jane Doe',
        headline: '',
        bio: '',
        location: '',
        resumeUrl: '',
        contactEmail: '',
        availabilityStatus: 'invalid_status',
      }).success,
    ).toBe(false);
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

  it('validates image magic bytes and rejects spoofed or mismatched payloads', () => {
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
    ]);
    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const svgBytes = new TextEncoder().encode('<svg onload="alert(1)"></svg>');

    expect(detectImageMimeFromBytes(jpegBytes)).toBe('image/jpeg');
    expect(detectImageMimeFromBytes(pngBytes)).toBe('image/png');
    expect(detectImageMimeFromBytes(webpBytes)).toBe('image/webp');
    expect(detectImageMimeFromBytes(svgBytes)).toBeNull();

    expect(validateImageBytes(jpegBytes, 'image/jpeg')).toEqual({
      ok: true,
      mimeType: 'image/jpeg',
      extension: 'jpg',
    });
    expect(validateImageBytes(pngBytes, 'image/png')).toEqual({
      ok: true,
      mimeType: 'image/png',
      extension: 'png',
    });
    expect(validateImageBytes(webpBytes, 'image/webp')).toEqual({
      ok: true,
      mimeType: 'image/webp',
      extension: 'webp',
    });

    expect(validateImageBytes(svgBytes, 'image/png').ok).toBe(false);
    expect(validateImageBytes(pngBytes, 'image/jpeg').ok).toBe(false);
    expect(validateImageBytes(new Uint8Array(0), 'image/png').ok).toBe(false);

    const oversizedPng = new Uint8Array(MAX_ASSET_BYTES + 1);
    oversizedPng.set(pngBytes, 0);
    expect(validateImageBytes(oversizedPng, 'image/png').ok).toBe(false);
  });

  it('extracts owned portfolio-assets storage keys and rejects unowned or external URLs', () => {
    const supabaseUrl = 'https://projref.supabase.co';

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/portfolio-assets/user-123/avatars/abc.webp`,
        'user-123',
        supabaseUrl,
      ),
    ).toBe('user-123/avatars/abc.webp');

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/portfolio-assets/user-123/projects/demo.png`,
        'user-123',
        supabaseUrl,
      ),
    ).toBe('user-123/projects/demo.png');

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/portfolio-assets/other-user/avatars/abc.webp`,
        'user-123',
        supabaseUrl,
      ),
    ).toBeNull();

    expect(
      extractOwnedAssetPath(
        'https://avatars.githubusercontent.com/u/12345?v=4',
        'user-123',
        supabaseUrl,
      ),
    ).toBeNull();

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/other-bucket/user-123/avatars/abc.webp`,
        'user-123',
        supabaseUrl,
      ),
    ).toBeNull();

    expect(
      extractOwnedAssetPath(
        'https://attacker.example/storage/v1/object/public/portfolio-assets/user-123/avatars/abc.webp',
        'user-123',
        supabaseUrl,
      ),
    ).toBeNull();

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/portfolio-assets/user-123/resumes/cv.pdf`,
        'user-123',
        supabaseUrl,
      ),
    ).toBe('user-123/resumes/cv.pdf');

    expect(
      extractOwnedAssetPath(
        `${supabaseUrl}/storage/v1/object/public/portfolio-assets/user-123/avatars/%2e%2e/secret.png`,
        'user-123',
        supabaseUrl,
      ),
    ).toBeNull();
  });

  it('validates PDF resume files, magic bytes, and external resume URLs', () => {
    const pdfBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n<<>>\nendobj');
    const fakePdfBytes = new TextEncoder().encode('<html>not a pdf</html>');

    expect(validateResumeFile({ size: 2048, type: 'application/pdf' })).toEqual({
      ok: true,
    });
    expect(
      validateResumeFile({ size: 2048, type: '', name: 'resume.pdf' }),
    ).toEqual({ ok: true });
    expect(validateResumeFile({ size: 0, type: 'application/pdf' }).ok).toBe(
      false,
    );
    expect(
      validateResumeFile({
        size: MAX_RESUME_BYTES + 1,
        type: 'application/pdf',
      }).ok,
    ).toBe(false);
    expect(validateResumeFile({ size: 1024, type: 'image/png' }).ok).toBe(false);

    expect(isPdfMagicBytes(pdfBytes)).toBe(true);
    expect(isPdfMagicBytes(fakePdfBytes)).toBe(false);

    expect(validateResumeBytes(pdfBytes, 'application/pdf')).toEqual({
      ok: true,
    });
    expect(validateResumeBytes(fakePdfBytes, 'application/pdf').ok).toBe(false);
    expect(validateResumeBytes(pdfBytes, 'text/plain').ok).toBe(false);

    expect(
      updateResumeUrlSchema.safeParse({
        resumeUrl: 'https://drive.google.com/file/d/abc/view',
      }).success,
    ).toBe(true);
    expect(updateResumeUrlSchema.safeParse({ resumeUrl: '' }).success).toBe(
      false,
    );
    expect(
      updateResumeUrlSchema.safeParse({ resumeUrl: 'javascript:alert(1)' })
        .success,
    ).toBe(false);
  });
});

describe('Built-in avatar presets', () => {
  it('provides 6 presets per category (18 total) backed by SVG files in public/avatars', () => {
    expect(AVATAR_PRESET_CATEGORIES).toHaveLength(3);
    expect(AVATAR_PRESETS).toHaveLength(18);

    const publicDir = path.resolve(__dirname, '../../public');
    for (const category of AVATAR_PRESET_CATEGORIES) {
      const items = AVATAR_PRESETS.filter((p) => p.category === category.key);
      expect(items).toHaveLength(6);
    }

    for (const preset of AVATAR_PRESETS) {
      const diskPath = path.join(publicDir, preset.path.replace(/^\//, ''));
      expect(existsSync(diskPath), `Missing SVG file for ${preset.id}`).toBe(
        true,
      );
    }
  });

  it('validates allowlisted preset IDs and sanitizes preset + external avatar URLs safely', () => {
    expect(
      selectAvatarPresetSchema.safeParse({ presetId: 'char-glasses' }).success,
    ).toBe(true);
    expect(
      selectAvatarPresetSchema.safeParse({ presetId: 'geo-bento' }).success,
    ).toBe(true);
    expect(
      selectAvatarPresetSchema.safeParse({ presetId: 'dev-branch' }).success,
    ).toBe(true);
    expect(
      selectAvatarPresetSchema.safeParse({ presetId: '../secret' }).success,
    ).toBe(false);
    expect(
      selectAvatarPresetSchema.safeParse({ presetId: 'unknown-preset' })
        .success,
    ).toBe(false);

    expect(sanitizeAvatarUrl('/avatars/geo-orb.svg')).toBe(
      '/avatars/geo-orb.svg',
    );
    expect(
      sanitizeAvatarUrl('https://avatars.githubusercontent.com/u/1?v=4'),
    ).toBe('https://avatars.githubusercontent.com/u/1?v=4');
    expect(sanitizeAvatarUrl('/avatars/not-in-allowlist.svg')).toBeNull();
    expect(sanitizeAvatarUrl('/demo/pulseapi-monitor.jpg')).toBeNull();
    expect(sanitizeAvatarUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeAvatarUrl('data:image/svg+xml,<svg/>')).toBeNull();
  });
});

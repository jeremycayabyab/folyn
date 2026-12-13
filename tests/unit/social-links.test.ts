import { describe, expect, it } from 'vitest';
import {
  reorderSocialLinkSchema,
  socialLinkFormSchema,
} from '@/lib/validation/social-link';

describe('Social link validation', () => {
  it('allows https, http, and mailto URLs', () => {
    expect(
      socialLinkFormSchema.safeParse({
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/alice',
      }).success,
    ).toBe(true);

    expect(
      socialLinkFormSchema.safeParse({
        platform: 'email',
        label: 'Email',
        url: 'mailto:alice@example.com',
      }).success,
    ).toBe(true);
  });

  it('defaults label to platform name when omitted, but requires label for custom links', () => {
    const githubResult = socialLinkFormSchema.safeParse({
      platform: 'github',
      label: '',
      url: 'https://github.com/alice',
    });
    expect(githubResult.success).toBe(true);
    if (githubResult.success) {
      expect(githubResult.data.label).toBe('GitHub');
    }

    const customMissing = socialLinkFormSchema.safeParse({
      platform: 'custom',
      label: '   ',
      url: 'https://alice.dev/blog',
    });
    expect(customMissing.success).toBe(false);

    const customValid = socialLinkFormSchema.safeParse({
      platform: 'custom',
      label: 'Personal Blog',
      url: 'https://alice.dev/blog',
    });
    expect(customValid.success).toBe(true);
  });

  it('blocks javascript:, data:, and invalid platforms', () => {
    expect(
      socialLinkFormSchema.safeParse({
        platform: 'website',
        label: 'Bad Link',
        url: 'javascript:alert(1)',
      }).success,
    ).toBe(false);

    expect(
      socialLinkFormSchema.safeParse({
        platform: 'website',
        label: 'Bad Data Link',
        url: 'data:text/html,<script>',
      }).success,
    ).toBe(false);

    expect(
      socialLinkFormSchema.safeParse({
        platform: 'unknown-network',
        label: 'Other',
        url: 'https://example.com',
      }).success,
    ).toBe(false);
  });

  it('validates reorderSocialLinkSchema', () => {
    expect(
      reorderSocialLinkSchema.safeParse({
        socialLinkId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'down',
      }).success,
    ).toBe(true);

    expect(
      reorderSocialLinkSchema.safeParse({
        socialLinkId: 'bad-id',
        direction: 'down',
      }).success,
    ).toBe(false);
  });
});

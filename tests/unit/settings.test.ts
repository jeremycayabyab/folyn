import { describe, expect, it } from 'vitest';
import {
  ACCENT_COLOR_PRESETS,
  getDefaultSectionOrderCopy,
  updateAccentColorSchema,
  updateSectionConfigSchema,
} from '@/lib/validation/settings';

describe('updateAccentColorSchema', () => {
  it('accepts valid 6-digit hex colors and normalizes to lowercase', () => {
    const parsed = updateAccentColorSchema.safeParse({
      accentColor: ' #2563EB ',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.accentColor).toBe('#2563eb');
    }
  });

  it('accepts all curated accent presets', () => {
    for (const preset of ACCENT_COLOR_PRESETS) {
      const parsed = updateAccentColorSchema.safeParse({
        accentColor: preset.value,
      });
      expect(parsed.success).toBe(true);
    }
  });

  it('rejects 3-digit hex, named colors, and CSS injection strings', () => {
    for (const invalid of [
      '#fff',
      'red',
      'rgb(0,0,0)',
      '#2563eb; background: red',
      '2563eb',
      '#gggggg',
      '',
    ]) {
      const parsed = updateAccentColorSchema.safeParse({
        accentColor: invalid,
      });
      expect(parsed.success).toBe(false);
    }
  });
});

describe('updateSectionConfigSchema', () => {
  it('accepts a valid 6-section configuration preserving array order', () => {
    const parsed = updateSectionConfigSchema.safeParse({
      order: [
        { key: 'skills', visible: false },
        { key: 'projects', visible: true },
        { key: 'educations', visible: true },
        { key: 'certifications', visible: false },
        { key: 'social_links', visible: true },
        { key: 'experiences', visible: true },
      ],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        order: [
          { key: 'skills', visible: false },
          { key: 'projects', visible: true },
          { key: 'educations', visible: true },
          { key: 'certifications', visible: false },
          { key: 'social_links', visible: true },
          { key: 'experiences', visible: true },
        ],
      });
    }
  });

  it('accepts the default section order copy', () => {
    const parsed = updateSectionConfigSchema.safeParse({
      order: getDefaultSectionOrderCopy(),
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects duplicate section keys', () => {
    const parsed = updateSectionConfigSchema.safeParse({
      order: [
        { key: 'projects', visible: true },
        { key: 'projects', visible: true },
        { key: 'educations', visible: true },
        { key: 'certifications', visible: true },
        { key: 'skills', visible: true },
        { key: 'social_links', visible: true },
      ],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects missing sections or unknown keys', () => {
    const missing = updateSectionConfigSchema.safeParse({
      order: [
        { key: 'projects', visible: true },
        { key: 'experiences', visible: true },
        { key: 'skills', visible: true },
      ],
    });
    expect(missing.success).toBe(false);

    const unknown = updateSectionConfigSchema.safeParse({
      order: [
        { key: 'projects', visible: true },
        { key: 'experiences', visible: true },
        { key: 'educations', visible: true },
        { key: 'certifications', visible: true },
        { key: 'skills', visible: true },
        { key: 'testimonials', visible: true },
      ],
    });
    expect(unknown.success).toBe(false);
  });
});

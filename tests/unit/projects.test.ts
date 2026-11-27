import { describe, expect, it } from 'vitest';
import {
  parseProjectTags,
  projectFormSchema,
  reorderProjectSchema,
  slugifyProjectTitle,
} from '@/lib/validation/project';

describe('Project helpers & Zod validation', () => {
  it('slugifies titles cleanly with safe fallback', () => {
    expect(slugifyProjectTitle('  Folyn Portfolio Engine!  ')).toBe(
      'folyn-portfolio-engine',
    );
    expect(slugifyProjectTitle('Next.js + Drizzle 2.0')).toBe(
      'next-js-drizzle-2-0',
    );
    expect(slugifyProjectTitle('---')).toBe('project');
  });

  it('parses comma-separated tags with case-insensitive deduplication', () => {
    expect(
      parseProjectTags(' TypeScript, Next.js, typescript , , Drizzle '),
    ).toEqual(['TypeScript', 'Next.js', 'Drizzle']);

    expect(parseProjectTags('')).toEqual([]);
  });

  it('validates projectFormSchema and normalizes blank optional URLs to null', () => {
    const valid = projectFormSchema.safeParse({
      title: '  Folyn  ',
      summary: 'Multi-tenant portfolio platform',
      description: 'Built with Next.js and Drizzle.',
      repoUrl: 'https://github.com/jeremycayabyab/folyn',
      liveUrl: '  ',
      imageUrl: '',
      tags: 'TypeScript, Next.js, Drizzle',
      isFeatured: true,
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.title).toBe('Folyn');
      expect(valid.data.repoUrl).toBe(
        'https://github.com/jeremycayabyab/folyn',
      );
      expect(valid.data.liveUrl).toBeNull();
      expect(valid.data.imageUrl).toBeNull();
      expect(valid.data.tags).toEqual(['TypeScript', 'Next.js', 'Drizzle']);
      expect(valid.data.isFeatured).toBe(true);
    }
  });

  it('rejects empty title and unsafe URL schemes in repoUrl, liveUrl, imageUrl', () => {
    expect(
      projectFormSchema.safeParse({
        title: '   ',
        summary: '',
        description: '',
        repoUrl: '',
        liveUrl: '',
        imageUrl: '',
        tags: '',
        isFeatured: false,
      }).success,
    ).toBe(false);

    expect(
      projectFormSchema.safeParse({
        title: 'Demo',
        summary: '',
        description: '',
        repoUrl: 'javascript:alert(1)',
        liveUrl: '',
        imageUrl: '',
        tags: '',
        isFeatured: false,
      }).success,
    ).toBe(false);

    expect(
      projectFormSchema.safeParse({
        title: 'Demo',
        summary: '',
        description: '',
        repoUrl: '',
        liveUrl: 'data:text/html,<script>',
        imageUrl: '',
        tags: '',
        isFeatured: false,
      }).success,
    ).toBe(false);
  });

  it('validates reorderProjectSchema UUID and direction', () => {
    expect(
      reorderProjectSchema.safeParse({
        projectId: '550e8400-e29b-41d4-a716-446655440000',
        direction: 'up',
      }).success,
    ).toBe(true);

    expect(
      reorderProjectSchema.safeParse({
        projectId: 'not-a-uuid',
        direction: 'sideways',
      }).success,
    ).toBe(false);
  });
});

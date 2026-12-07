import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/u/'],
        disallow: ['/dashboard', '/onboarding', '/api/', '/auth/', '/login', '/signup'],
      },
    ],
  };
}

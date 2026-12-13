import { expect, test } from '@playwright/test';

test.describe('Core smoke tests (no external credentials required)', () => {
  test('landing page renders Folyn branding and navigates to sign in', async ({
    page,
  }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await expect(page.getByText('Folyn', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Build, preview, and publish your portfolio in minutes.',
      }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('heading', { name: 'Sign in to Folyn' }),
    ).toBeVisible();
  });

  test('dark mode toggle updates document theme and persists across reloads', async ({
    page,
  }) => {
    await page.goto('/');

    const html = page.locator('html');
    const darkButton = page.getByRole('button', { name: 'Dark mode' });
    const lightButton = page.getByRole('button', { name: 'Light mode' });

    await expect(darkButton).toBeVisible();
    await darkButton.click();
    await expect(html).toHaveClass(/\bdark\b/);
    await expect(darkButton).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(html).toHaveClass(/\bdark\b/);
    await expect(darkButton).toHaveAttribute('aria-pressed', 'true');

    await lightButton.click();
    await expect(html).not.toHaveClass(/\bdark\b/);
    await expect(lightButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('auth pages render email/password fields and switch cleanly', async ({
    page,
  }) => {
    await page.goto('/login');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();

    await page.getByRole('link', { name: 'Create one' }).click();
    await expect(page).toHaveURL(/\/signup$/);
    await expect(
      page.getByRole('heading', { name: 'Create your Folyn account' }),
    ).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(
      page.getByLabel('Confirm password', { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Create account' }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('unauthenticated requests to protected routes redirect to /login with next param', async ({
    page,
  }) => {
    for (const protectedPath of [
      '/dashboard',
      '/dashboard/projects',
      '/dashboard/settings',
      '/dashboard/preview',
      '/onboarding',
    ]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(
        new RegExp(`/login\\?next=${encodeURIComponent(protectedPath)}$`),
      );
    }
  });

  test('reserved, malformed, and unknown handles return 404 portfolio not found', async ({
    page,
    request,
  }) => {
    const healthRes = await request.get('/api/health');
    const healthJson = (await healthRes.json()) as { database?: string };
    const handlesToCheck =
      healthJson.database === 'connected'
        ? ['admin', 'bad--slug', 'nonexistent-e2e-handle-99999']
        : ['admin', 'bad--slug'];

    for (const handle of handlesToCheck) {
      const response = await page.goto(`/u/${handle}`);
      expect(response?.status()).toBe(404);
      await expect(
        page.getByRole('heading', { name: 'Portfolio not found' }),
      ).toBeVisible();
    }

    const reservedOgRes = await request.get('/u/admin/opengraph-image');
    expect(reservedOgRes.status()).toBe(404);

    const reservedResumeRes = await request.get('/u/admin/resume');
    expect(reservedResumeRes.status()).toBe(404);

    if (healthJson.database === 'connected') {
      const unknownOgRes = await request.get(
        '/u/nonexistent-e2e-handle-99999/opengraph-image',
      );
      expect(unknownOgRes.status()).toBe(404);

      const unknownResumeRes = await request.get(
        '/u/nonexistent-e2e-handle-99999/resume',
      );
      expect(unknownResumeRes.status()).toBe(404);
    }
  });

  test('health and analytics API contracts behave safely', async ({
    request,
  }) => {
    const healthRes = await request.get('/api/health');
    expect([200, 503]).toContain(healthRes.status());
    const healthJson = (await healthRes.json()) as {
      status?: string;
      database?: string;
      timestamp?: string;
    };
    expect(['ok', 'degraded']).toContain(healthJson.status);
    expect(typeof healthJson.timestamp).toBe('string');

    const badAnalyticsRes = await request.post('/api/analytics', {
      data: { username: '', eventType: 'invalid_event' },
    });
    expect(badAnalyticsRes.status()).toBe(400);

    const reservedAnalyticsRes = await request.post('/api/analytics', {
      data: { username: 'admin', eventType: 'page_view' },
    });
    expect(reservedAnalyticsRes.status()).toBe(404);

    if (healthJson.database === 'connected') {
      const unknownPortfolioRes = await request.post('/api/analytics', {
        data: {
          username: 'nonexistent-e2e-handle-99999',
          eventType: 'page_view',
        },
      });
      expect(unknownPortfolioRes.status()).toBe(404);
    }
  });
});

import { expect, test } from '@playwright/test';

const publicUsername = process.env.E2E_PUBLIC_USERNAME?.trim();

test.describe('Published public portfolio E2E (opt-in via E2E_PUBLIC_USERNAME)', () => {
  test.skip(
    !publicUsername,
    'Set E2E_PUBLIC_USERNAME to run live published portfolio smoke tests.',
  );

  test('renders public portfolio, serves PNG OG card, and accepts analytics beacon', async ({
    page,
    request,
  }) => {
    const username = publicUsername as string;
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    const pageRes = await page.goto(`/u/${username}`);
    expect(pageRes?.status()).toBe(200);
    await expect(page.getByText(`@${username}`)).toBeVisible();
    expect(pageErrors).toHaveLength(0);

    const ogRes = await request.get(`/u/${username}/opengraph-image`);
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()['content-type']).toMatch(/^image\/png/);

    const analyticsRes = await request.post('/api/analytics', {
      data: { username, eventType: 'page_view' },
    });
    expect(analyticsRes.status()).toBe(202);
  });
});

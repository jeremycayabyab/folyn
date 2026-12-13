import { expect, test } from '@playwright/test';

const testEmail = process.env.E2E_TEST_EMAIL?.trim();
const testPassword = process.env.E2E_TEST_PASSWORD?.trim();

test.describe('Authenticated dashboard E2E (opt-in via E2E_TEST_EMAIL / E2E_TEST_PASSWORD)', () => {
  test.skip(
    !testEmail || !testPassword,
    'Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD to run authenticated dashboard E2E tests.',
  );

  test('signs in and loads core dashboard pages cleanly', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.goto('/login');
    await page.getByLabel('Email').fill(testEmail as string);
    await page.getByLabel('Password', { exact: true }).fill(testPassword as string);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 20_000 });

    if (page.url().includes('/dashboard')) {
      for (const route of [
        '/dashboard/profile',
        '/dashboard/projects',
        '/dashboard/settings',
        '/dashboard/preview',
      ]) {
        const res = await page.goto(route);
        expect(res?.status()).toBe(200);
      }
    }

    expect(pageErrors).toHaveLength(0);
  });
});

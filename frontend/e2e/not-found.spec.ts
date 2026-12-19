import { test, expect } from '@playwright/test';

import { seedAndGo } from './fixtures/store-seed';

test.describe('unknown routes', () => {
  test('shows a 404 screen and a route back to dashboard', async ({ page }) => {
    await seedAndGo(page, '/this-page-does-not-exist');

    await expect(page.getByText('Page not found')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Go to dashboard' })).toBeVisible();

    await page.getByRole('button', { name: 'Go to dashboard' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });
});

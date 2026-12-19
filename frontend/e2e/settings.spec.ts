import { test, expect } from '@playwright/test';
import { seedAndGo } from './fixtures/store-seed';

test.describe('settings balances', () => {
  test.beforeEach(async ({ page }) => {
    await seedAndGo(page, '/settings');
  });

  test('shows incomplete account and debt freshness and does not reconcile automatically', async ({
    page,
  }) => {
    await expect(
      page.getByText(/manually maintained and may not be a complete inventory/i),
    ).toBeVisible();
    await expect(page.getByText('Needs review').first()).toBeVisible();

    await page.getByLabel('Account name').fill('Weekend Cash');
    await page.getByLabel('Account type').selectOption('savings');
    await page.getByLabel('Account balance').fill('2000');
    await page.getByRole('button', { name: 'Add' }).click();

    await expect(page.getByDisplayValue('Weekend Cash')).toBeVisible();

    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('finpath-store') ?? '{}'),
    );
    expect(saved.state.savings).toBe(15000);
  });
});

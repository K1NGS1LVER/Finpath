import { test, expect } from '@playwright/test';
import { seedAndGo } from './fixtures/store-seed';

test.describe('dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await seedAndGo(page, '/dashboard');
  });

  test('health score ring is visible with a numeric score', async ({ page }) => {
    // The SVG has aria-label="Health score: X out of 100"
    const ring = page.getByLabel(/health score.*out of 100/i);
    await expect(ring).toBeVisible();
    // The score overlay text exists (exact match to avoid collision with badge description text)
    await expect(page.getByText('Score', { exact: true })).toBeVisible();
  });

  test('financial overview section renders KPI cards', async ({ page }) => {
    await expect(page.getByText('Financial Overview')).toBeVisible();
    // Health Meter label
    await expect(page.getByText('Health Meter')).toBeVisible();
  });

  test('active goals section shows seeded goals', async ({ page }) => {
    // The view-all button exists (goals are seeded)
    const viewAllBtn = page.getByLabel('View all goals');
    await expect(viewAllBtn).toBeVisible();
    // At least one goal name from seed is visible in the goals list
    await expect(page.getByRole('button', { name: 'View goal: Emergency Fund' })).toBeVisible();
  });

  test('accepts the weekly review without changing financial data', async ({ page }) => {
    await expect(page.getByText('Weekly Money Date')).toBeVisible();
    await expect(
      page.getByRole('paragraph').filter({ hasText: /Build your emergency fund/i }),
    ).toBeVisible();
    await expect(page.getByText(/Review 2 account balances/i)).toBeVisible();

    await page.getByRole('button', { name: 'Reviewed for this week' }).click();
    await expect(page.getByText('Weekly Money Date')).toHaveCount(0);

    await expect
      .poll(async () =>
        page.evaluate(() => {
          const saved = JSON.parse(localStorage.getItem('finpath-store') ?? '{}');
          return saved.state?.moneyDateReview;
        }),
      )
      .toEqual({
        weekKey: expect.any(String),
        outcome: 'accepted',
        actionId: 'health-score-0',
      });

    const savings = await page.evaluate(
      () => JSON.parse(localStorage.getItem('finpath-store') ?? '{}').state?.savings,
    );
    expect(savings).toBe(15000);
  });

  test('later hides the card for the mount and persists deferred state', async ({ page }) => {
    await page.getByRole('button', { name: 'Later' }).click();
    await expect(page.getByText('Weekly Money Date')).toHaveCount(0);
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const saved = JSON.parse(localStorage.getItem('finpath-store') ?? '{}');
          return saved.state?.moneyDateReview?.outcome;
        }),
      )
      .toBe('deferred');
  });
});

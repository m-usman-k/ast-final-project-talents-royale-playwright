/**
 * Generated & refined using Playwright Codegen:
 *   npx playwright codegen https://talentsroyale.com
 * Demonstrates recorded user interactions across Home -> Finale -> Login -> Signup.
 */
const { test, expect } = require('../../fixtures/appFixtures');

test.describe('Playwright Codegen Recorded Flow @codegen @smoke', () => {
  /**
   * TC-10: Replays a guest user journey recorded via "npx playwright codegen" across
   * Home -> Finale Royale -> Login (fills preview credentials without submitting) -> Signup heading check.
   */
  test('TC-10 recorded guest journey across Home, Finale Royale, Login and Signup', async ({
    page,
    homePage
  }) => {
    await expect(homePage.heading).toBeVisible();
    await page.getByRole('link', { name: /GO TO FINALE ROYALE/i }).click({ force: true });
    await page.waitForURL(/\/finale-royale\/?(?:\?.*)?$/);

    await expect(page.locator('h1.finale-title-content')).toBeVisible();
    await page.getByRole('button', { name: 'Login to Vote', exact: true }).first().click({
      force: true
    });
    await page.waitForURL(/\/login\/?$/);

    await page.getByPlaceholder('Username or Email').fill('codegen_preview_user');
    await page.getByPlaceholder('Password', { exact: true }).fill('PreviewPass123!');
    await expect(page.getByPlaceholder('Username or Email')).toHaveValue('codegen_preview_user');

    await page.goto('/signup/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1, name: 'Signup', exact: true })).toBeVisible();
  });
});

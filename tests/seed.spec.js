const { test, expect } = require('../fixtures/appFixtures');

test.describe('Environment Seed @smoke', () => {
  test('seed loads Talents Royale home page', async ({ page, homePage }) => {
    await expect(page).toHaveTitle('Rookie Arena - Talents Royale');
    await expect(homePage.heading).toBeVisible();
  });
});

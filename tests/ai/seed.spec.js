const { test, expect } = require('../../fixtures/appFixtures');

test.describe('Environment Seed @smoke', () => {
  /**
   * Environment Seed: Opens the Talents Royale home page (/) via the homePage fixture
   * and verifies the page title and ROOKIE ARENA heading as the starting point for Playwright's AI Planner Agent.
   */
  test('seed loads Talents Royale home page', async ({ page, homePage }) => {
    await expect(page).toHaveTitle('Rookie Arena - Talents Royale');
    await expect(homePage.heading).toBeVisible();
  });
});

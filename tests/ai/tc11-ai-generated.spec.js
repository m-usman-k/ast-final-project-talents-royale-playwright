/**
 * AI-Generated Test Suite (Playwright Planner -> Generator -> Healer Workflow)
 * Plan source: docs/ai-test-plan.md
 * Healing log: docs/healer-log.md
 */
const { test, expect } = require('../../fixtures/appFixtures');

test.describe('AI-Generated & Healed Guest Journey @ai @regression', () => {
  /**
   * TC-11: Runs the AI Planner/Generator guest discovery journey (scenarios AI-01 to AI-03),
   * uses the Healer-patched 'Login to Vote' role locator to verify redirect to /login/,
   * attaches a screenshot, and verifies NavigationComponent's XPath Signup link.
   */
  test('TC-11 AI-generated guest discovery and healed vote guard verification', async ({
    page,
    homePage,
    finalePage,
    navComponent
  }, testInfo) => {
    // Generated from Planner Scenario AI-01: Verify Home closure notice & CTA
    await expect(homePage.heading).toBeVisible();
    await expect(homePage.closureHeading).toBeVisible();
    await expect(homePage.reopenNotice).toContainText('January 1, 2027');

    // Generated from Planner Scenario AI-02: Navigate to Finale Royale & verify leaderboard
    await homePage.goToFinale();
    await finalePage.waitForReady();
    await expect(finalePage.leaderboardHeading).toBeVisible();

    // Healer Agent Fix (see docs/healer-log.md):
    // Initial brittle selector `button.vote-now-btn` failed on live DOM.
    // Healed to resilient role-based locator:
    const healedVoteButton = page.getByRole('button', { name: 'Login to Vote', exact: true }).first();
    await expect(healedVoteButton).toBeVisible();
    await healedVoteButton.click({ force: true });

    await page.waitForURL(/\/login\/?$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Signin', exact: true })).toBeVisible();

    const evidencePath = testInfo.outputPath('tc11-ai-generated.png');
    await page.screenshot({ path: evidencePath, animations: 'disabled' });
    await testInfo.attach('tc11-ai-generated', {
      path: evidencePath,
      contentType: 'image/png'
    });

    // Generated from Planner Scenario AI-03: Verify NavigationComponent XPath link to Signup
    await expect(navComponent.signupNavLink.first()).toBeVisible();
  });
});

const { test, expect } = require('../../fixtures/appFixtures');

test.describe('Expected Failures (test.fail) & Intentionally Failing Demo Tests @failing', () => {
  /**
   * TC-34 (@expected-fail): Demonstrates Playwright's test.fail() annotation.
   * Asserts an intentionally wrong page title; because test.fail() is active,
   * Playwright expects the assertion to fail and marks the test as Passed (Expected Failure).
   */
  test('TC-34 expected failure via test.fail() on wrong page title @expected-fail', async ({
    page,
    homePage
  }) => {
    test.fail(
      true,
      'Intentional expected failure: demonstrates Playwright test.fail() on a wrong title assertion'
    );
    await expect(homePage.heading).toBeVisible();
    await expect(page).toHaveTitle('Non-Existent Arena Title', { timeout: 2_000 });
  });

  /**
   * TC-35 (@expected-fail): Reproduces the brittle pre-Healer selector (button.vote-now-btn)
   * documented in docs/healer-log.md. Marked with test.fail() so Playwright verifies
   * the selector still fails as expected.
   */
  test('TC-35 expected failure via test.fail() on brittle pre-Healer vote selector @expected-fail', async ({
    page,
    finalePage
  }) => {
    test.fail(
      true,
      'Intentional expected failure: reproduces the brittle pre-Healer selector from docs/healer-log.md'
    );
    await finalePage.open();
    await finalePage.waitForReady();
    await expect(page.locator('button.vote-now-btn')).toBeVisible({ timeout: 2_000 });
  });

  /**
   * TC-36 (@demo-fail): Intentionally failing UI assertion against the live closure notice
   * (expects "December 31, 2099" instead of "January 1, 2027") to demonstrate real red
   * failure reporting, failure screenshot capture, video recording, and Trace Viewer.
   */
  test('TC-36 intentional demo failure on reopen date to generate failure evidence @demo-fail @ui', async ({
    homePage
  }) => {
    await expect(homePage.heading).toBeVisible();
    await expect(homePage.reopenNotice).toContainText('December 31, 2099', { timeout: 2_000 });
  });

  /**
   * TC-37 (@demo-fail @api): Intentionally failing API status assertion against a 404 route
   * (expects HTTP 200 when the server returns 404) to demonstrate API failure diffs in reports.
   */
  test('TC-37 intentional demo failure on API 404 status assertion @demo-fail @api', async ({
    request
  }) => {
    const response = await request.get('/non-existent-qa-route-404/');
    expect(response.status()).toBe(200);
  });
});

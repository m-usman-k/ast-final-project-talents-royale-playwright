const { test, expect } = require('../../fixtures/appFixtures');

test.describe('Home Page Smoke & Visual Suite @smoke @ui @visual', () => {
  test.beforeEach(async ({ homePage }) => {
    await expect(homePage.heading).toBeVisible();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      const failPath = testInfo.outputPath('tc01-failure-debug.png');
      await page.screenshot({ path: failPath, fullPage: true });
    }
  });

  /**
   * TC-01: Verifies the home page loads cleanly (title, ROOKIE ARENA heading, closure card,
   * January 1, 2027 reopen notice, Finale CTA link, and hidden error alert), tests CTA hover
   * and zero horizontal overflow, attaches an element screenshot, and runs visual regression
   * (toHaveScreenshot) against the Chromium baseline.
   */
  test('TC-01 homepage smoke, closure notice and visual baseline @smoke @ui @visual', async ({
    page,
    homePage
  }, testInfo) => {
    await expect(page).toHaveTitle('Rookie Arena - Talents Royale');
    await expect(homePage.heading).toBeVisible();
    await expect(homePage.closureHeading).toBeVisible();
    await expect(homePage.closureCardXPath).toBeVisible();
    await expect(homePage.reopenNotice).toContainText('January 1, 2027');
    await expect(homePage.finaleCta).toBeVisible();
    await expect(homePage.finaleCtaXPath).toHaveAttribute('href', '/finale-royale/');
    await expect(homePage.errorAlert).toBeHidden();

    await homePage.hoverFinaleCta();

    const layout = await homePage.getHorizontalOverflow();
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewportWidth);

    await homePage.waitForFonts();
    const evidencePath = testInfo.outputPath('tc01-home-closure-notice.png');
    await homePage.closureCard.screenshot({
      path: evidencePath,
      animations: 'disabled'
    });
    await testInfo.attach('tc01-home-closure-notice', {
      path: evidencePath,
      contentType: 'image/png'
    });

    if (testInfo.project.name === 'chromium') {
      await expect(homePage.closureCard).toHaveScreenshot('home-closure-notice.png', {
        animations: 'disabled',
        maxDiffPixelRatio: 0.02
      });
    }
  });
});

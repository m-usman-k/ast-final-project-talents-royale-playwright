const { test, expect } = require('../fixtures/appFixtures');
const viewports = require('../test-data/responsive-viewports.json');

test.describe('Responsive Design Verification @responsive @ddt @ui', () => {
  for (const vp of viewports) {
    test(`TC-09 ${vp.id} ${vp.label} (${vp.width}x${vp.height}) renders home and finale without horizontal overflow`, async ({
      page,
      homePage,
      finalePage
    }, testInfo) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      await homePage.open();
      await expect(homePage.heading).toBeVisible();
      await expect(homePage.finaleCta).toBeVisible();

      const homeLayout = await homePage.getHorizontalOverflow();
      expect(homeLayout.scrollWidth, `Home overflow on ${vp.label}`).toBeLessThanOrEqual(
        homeLayout.viewportWidth
      );

      await finalePage.open();
      await finalePage.waitForReady();
      await expect(finalePage.leaderboardHeading).toBeVisible();

      const finaleLayout = await finalePage.getHorizontalOverflow();
      expect(finaleLayout.scrollWidth, `Finale overflow on ${vp.label}`).toBeLessThanOrEqual(
        finaleLayout.viewportWidth
      );

      if (testInfo.project.name === 'chromium' && vp.label !== 'Desktop') {
        const evidencePath = testInfo.outputPath(`tc09-responsive-${vp.label.toLowerCase()}.png`);
        await page.screenshot({
          path: evidencePath,
          fullPage: false,
          animations: 'disabled'
        });
        await testInfo.attach(`tc09-responsive-${vp.label.toLowerCase()}`, {
          path: evidencePath,
          contentType: 'image/png'
        });
      }
    });
  }
});

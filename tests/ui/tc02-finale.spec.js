const { test, expect } = require('../../fixtures/appFixtures');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('Finale Royale Leaderboard & Guest Guard @regression @ui', () => {
  /**
   * TC-02: Navigates from Home to /finale-royale/, waits for the live countdown timer to finish loading,
   * verifies Total Members matches the leaderboard row count and guest vote buttons/counts, checks
   * horizontal overflow and attaches a screenshot, confirms clicking 'Login to Vote' redirects guests
   * to /login/, and tests Back/Reload/Forward browser history on Chromium.
   */
  test('TC-02 navigate to Finale Royale, verify leaderboard and guest vote guard @regression @ui', async ({
    page,
    homePage,
    finalePage
  }, testInfo) => {
    await homePage.goToFinale();
    await finalePage.waitForReady();

    await expect(page).toHaveURL(/\/finale-royale\/$/);
    await expect(page).toHaveTitle('Finale Royale - Talents Royale');
    await expect(finalePage.heading).toHaveText(/Finale\s*Royale/);
    await expect(finalePage.leaderboardHeading).toBeVisible();
    await expect(finalePage.leaderboardHeadingXPath).toBeVisible();
    await expect(finalePage.countdown).toHaveText(
      /(\d+d \d+h \d+m \d+s)|Tournament Ended/
    );

    const totalMembers = await finalePage.getTotalMembers();
    expect(totalMembers).toBeGreaterThan(0);
    await expect(finalePage.rows).toHaveCount(totalMembers);
    await expect(finalePage.voteButtons.first()).toBeVisible();
    await expect(finalePage.voteButtons.first()).toHaveText('Login to Vote');
    await expect(finalePage.rows.first()).toContainText(/\d+ votes?/);

    const layout = await finalePage.getHorizontalOverflow();
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewportWidth);

    await finalePage.leaderboard.scrollIntoViewIfNeeded();
    const evidencePath = testInfo.outputPath('tc02-finale-leaderboard.png');
    await page.screenshot({
      path: evidencePath,
      fullPage: false,
      animations: 'disabled'
    });
    await testInfo.attach('tc02-finale-leaderboard', {
      path: evidencePath,
      contentType: 'image/png'
    });

    const loginPage = new LoginPage(page);
    await finalePage.clickGuestVote();
    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.errorAlert).toBeHidden();

    if (testInfo.project.name === 'chromium') {
      await finalePage.goBack();
      await expect(page).toHaveURL(/\/finale-royale\/?(?:\?.*)?$/);
      await finalePage.waitForReady();
      await expect(finalePage.leaderboardHeading).toBeVisible();

      await finalePage.reloadPage();
      await finalePage.waitForReady();
      await expect(finalePage.leaderboardHeading).toBeVisible();

      await finalePage.goForward();
      await expect(page).toHaveURL(/\/login\/?$/);
      await expect(loginPage.heading).toBeVisible();
    }
  });
});

const { test, expect } = require('../../fixtures/appFixtures');

test.describe('Navigation Bar, Arena Routes & 404 Handling @navigation @regression @ui', () => {
  /**
   * TC-12: Verifies the top navigation bar on / displays all 5 arena links
   * (Rookie, Recruit, Veteran, Champion, Finale Royale) with expected href attributes.
   */
  test('TC-12 navbar displays all five arena links with valid href attributes', async ({
    page,
    homePage
  }) => {
    await expect(homePage.heading).toBeVisible();

    const expectedArenas = [
      { text: 'Rookie', href: '/rookie' },
      { text: 'Recruit', href: '/recruit' },
      { text: 'Veteran', href: '/veteran' },
      { text: 'Champion', href: '/champion' },
      { text: 'Finale Royale', href: '/finale-royale' }
    ];

    for (const arena of expectedArenas) {
      const link = page.locator(`header a[href="${arena.href}"], nav a[href="${arena.href}"]`).first();
      await expect(link).toBeVisible();
      await expect(link).toContainText(arena.text);
    }
  });

  /**
   * TC-13: Clicks the 'Finale Royale' link directly in the top navigation bar from /
   * and verifies navigation to /finale-royale/ with the FINALE CONTESTANTS leaderboard heading.
   */
  test('TC-13 clicking Finale Royale in navbar navigates to leaderboard', async ({
    page,
    homePage,
    finalePage
  }) => {
    await expect(homePage.heading).toBeVisible();

    const finaleNavLink = page.locator('header a[href="/finale-royale"], nav a[href="/finale-royale"]').first();
    await expect(finaleNavLink).toBeVisible();
    await finaleNavLink.click({ force: true });

    await page.waitForURL(/\/finale-royale\/?$/);
    await finalePage.waitForReady();
    await expect(finalePage.leaderboardHeading).toBeVisible();
  });

  /**
   * TC-14: Visits each of the 4 regular arena routes (/rookie, /recruit, /veteran, /champion)
   * and verifies every route returns HTTP 200 and displays the Finale Royale closure notice.
   */
  test('TC-14 all four regular arena routes return 200 and show closure notice', async ({
    page,
    homePage
  }) => {
    const arenaRoutes = ['/rookie', '/recruit', '/veteran', '/champion'];

    for (const routePath of arenaRoutes) {
      const response = await page.goto(routePath, { waitUntil: 'domcontentloaded' });
      expect(response.status(), `Expected 200 for ${routePath}`).toBe(200);
      await expect(homePage.closureHeading).toBeVisible();
    }
  });

  /**
   * TC-15: Navigates to an unknown route (/non-existent-qa-route-404/) and confirms
   * the server returns HTTP 404 without crashing the browser page.
   */
  test('TC-15 unknown route returns HTTP 404 cleanly', async ({ page }) => {
    const response = await page.goto('/non-existent-qa-route-404/', {
      waitUntil: 'domcontentloaded'
    });
    expect(response.status()).toBe(404);
    await expect(page.locator('body')).toBeVisible();
  });

  /**
   * TC-16: Starts on /login/, verifies NavigationComponent's XPath signup link is visible,
   * navigates to /signup/, and confirms the Signup H1 heading renders.
   */
  test('TC-16 guest can navigate from Login to Signup via NavigationComponent', async ({
    loginPage,
    signupPage,
    navComponent
  }) => {
    await expect(loginPage.heading).toBeVisible();
    await expect(navComponent.signupNavLink.first()).toBeVisible();

    await navComponent.navigateTo('/signup/');
    await expect(signupPage.heading).toBeVisible();
  });

  /**
   * TC-17: Starts on /signup/, verifies NavigationComponent's XPath login link is visible,
   * navigates to /login/, and confirms the Signin H1 heading renders.
   */
  test('TC-17 guest can navigate from Signup to Login via NavigationComponent', async ({
    loginPage,
    signupPage,
    navComponent
  }) => {
    await signupPage.open();
    await expect(signupPage.heading).toBeVisible();
    await expect(navComponent.loginNavLink.first()).toBeVisible();

    await navComponent.navigateTo('/login/');
    await expect(loginPage.heading).toBeVisible();
  });
});

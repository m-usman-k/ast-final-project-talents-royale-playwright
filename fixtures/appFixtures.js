/**
 * Custom Playwright Fixtures (fixtures/appFixtures.js)
 * Extends @playwright/test with an automatic third-party script blocker and
 * pre-opened / lazy Page Object Model (POM) fixtures so tests stay clean and DRY.
 */
const base = require('@playwright/test');
const { FinalePage } = require('../pages/FinalePage');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { NavigationComponent } = require('../pages/NavigationComponent');
const { ProfilePage } = require('../pages/ProfilePage');
const { SignupPage } = require('../pages/SignupPage');

const HEAVY_THIRD_PARTY_URL =
  /youtube\.com|ytimg\.com|googletagmanager\.com|google-analytics\.com|doubleclick\.net|jnn-pa\.googleapis\.com/;

const test = base.test.extend({
  /** Auto-fixture: aborts heavy third-party analytics/video scripts on every UI test to prevent hangs. */
  blockHeavyThirdParties: [
    async ({ page }, use) => {
      await page.route(HEAVY_THIRD_PARTY_URL, (route) => route.abort());
      await use();
    },
    { auto: true }
  ],

  /** Pre-opened fixture: instantiates HomePage and navigates to / before the test body runs. */
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.open();
    await use(homePage);
  },

  /** Pre-opened fixture: instantiates LoginPage and navigates to /login/ before the test body runs. */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await use(loginPage);
  },

  /** Lazy fixture: provides a FinalePage instance (test controls when to navigate). */
  finalePage: async ({ page }, use) => {
    await use(new FinalePage(page));
  },

  /** Lazy fixture: provides a ProfilePage instance for /profile?tab=settings. */
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  /** Lazy fixture: provides a SignupPage instance for /signup/. */
  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },

  /** Lazy fixture: provides a NavigationComponent instance for shared header/nav links. */
  navComponent: async ({ page }, use) => {
    await use(new NavigationComponent(page));
  }
});

module.exports = { test, expect: base.expect };

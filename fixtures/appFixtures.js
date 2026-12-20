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
  blockHeavyThirdParties: [
    async ({ page }, use) => {
      await page.route(HEAVY_THIRD_PARTY_URL, (route) => route.abort());
      await use();
    },
    { auto: true }
  ],

  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.open();
    await use(homePage);
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await use(loginPage);
  },

  finalePage: async ({ page }, use) => {
    await use(new FinalePage(page));
  },

  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },

  navComponent: async ({ page }, use) => {
    await use(new NavigationComponent(page));
  }
});

module.exports = { test, expect: base.expect };

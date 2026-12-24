const fs = require('fs');
const path = require('path');
const { test, expect } = require('../../fixtures/appFixtures');
const { LoginPage } = require('../../pages/LoginPage');
const { ProfilePage } = require('../../pages/ProfilePage');
const invalidLoginData = require('../../test-data/invalid-login.json');

const BASE_URL = (process.env.BASE_URL || 'https://talentsroyale.com').replace(/\/$/, '');
const AUTH_STATE_PATH = path.resolve('playwright', '.auth', 'account.json');
const DESKTOP_VIEWPORT = { width: 1366, height: 768 };

function getEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and add the test account value.`
    );
  }

  return value;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test.describe('Authentication, Session Management & Negative Login @auth', () => {
  /**
   * TC-03: Toggles Remember Me, logs in with .env credentials, verifies /profile?tab=settings
   * and the welcome banner, exports storageState (including the sessionid cookie) to
   * playwright/.auth/account.json, reuses that saved session in a fresh BrowserContext,
   * logs out, and confirms /profile redirects back to /login/?next=/profile.
   */
  test('TC-03 valid login, saved session reuse and logout @auth @e2e', async ({
    page,
    browser,
    loginPage,
    profilePage
  }, testInfo) => {
    const username = getEnv('TR_USERNAME');
    const password = getEnv('TR_PASSWORD');
    const handlePattern = new RegExp(`^@${escapeRegExp(username)}$`, 'i');

    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.submitButtonXPath).toBeVisible();
    await expect(loginPage.errorAlert).toBeHidden();

    await loginPage.toggleRememberMe(true);
    await expect(loginPage.rememberCheckbox).toBeChecked();
    await loginPage.toggleRememberMe(false);
    await expect(loginPage.rememberCheckbox).not.toBeChecked();

    await loginPage.login(username, password);

    await expect(page).toHaveURL(/\/profile\?tab=settings$/);
    await expect(profilePage.heading).toHaveText(handlePattern);
    await expect(profilePage.successAlert).toContainText(/welcome back/i);

    const evidencePath = testInfo.outputPath('tc03-login-success.png');
    await profilePage.successAlert.screenshot({
      path: evidencePath,
      animations: 'disabled'
    });
    await testInfo.attach('tc03-login-success', {
      path: evidencePath,
      contentType: 'image/png'
    });

    fs.mkdirSync(path.dirname(AUTH_STATE_PATH), { recursive: true });
    await page.context().storageState({ path: AUTH_STATE_PATH });

    const savedState = JSON.parse(fs.readFileSync(AUTH_STATE_PATH, 'utf8'));
    expect(savedState.cookies.some((cookie) => cookie.name === 'sessionid')).toBe(true);

    const restoredContext = await browser.newContext({
      baseURL: BASE_URL,
      viewport: DESKTOP_VIEWPORT,
      storageState: AUTH_STATE_PATH
    });

    try {
      const restoredPage = await restoredContext.newPage();
      const restoredProfile = new ProfilePage(restoredPage);

      await restoredProfile.openSettings();
      await expect(restoredProfile.heading).toHaveText(handlePattern);

      await restoredProfile.logout();
      await expect(restoredPage).toHaveURL(`${BASE_URL}/`);

      await restoredPage.goto('/profile', { waitUntil: 'domcontentloaded' });
      await expect(restoredPage).toHaveURL(/\/login\/?\?next=\/profile$/);
      await expect(new LoginPage(restoredPage).heading).toBeVisible();
    } finally {
      await restoredContext.close();
    }
  });

  /**
   * TC-04a & TC-04b (DDT): Loops through test-data/invalid-login.json (unknown username and
   * wrong password), submits invalid credentials, verifies login stays on /login/ with expected
   * error alerts and preserved username input, attaches screenshots, and confirms /profile stays protected.
   */
  for (const row of invalidLoginData) {
    test(`${row.id} invalid login is rejected: ${row.scenario} @auth @negative @ddt`, async ({
      page,
      loginPage
    }, testInfo) => {
      const username = row.useEnvUsername ? getEnv('TR_USERNAME') : row.username;

      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.errorAlert).toBeHidden();
      await loginPage.login(username, row.password);

      await expect(page).toHaveURL(/\/login\/?$/);
      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.errorAlert).toHaveText(row.expectedAlert);
      await expect(loginPage.formErrors).toContainText(row.expectedFormError);
      await expect(loginPage.usernameInput).toHaveValue(username);

      const evidencePath = testInfo.outputPath(`${row.id}-invalid-login.png`);
      await page.screenshot({
        path: evidencePath,
        fullPage: false,
        animations: 'disabled'
      });
      await testInfo.attach(`${row.id}-invalid-login`, {
        path: evidencePath,
        contentType: 'image/png'
      });

      await page.goto('/profile', { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(/\/login\/?\?next=\/profile$/);
      await expect(loginPage.heading).toBeVisible();
    });
  }
});

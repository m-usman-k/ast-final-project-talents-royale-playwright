const { test, expect } = require('../../fixtures/appFixtures');
const { FIELD_IDS } = require('../../pages/SignupPage');

test.describe('Form Attributes, Keyboard Navigation & Accessibility @forms @a11y @regression @ui', () => {
  /**
   * TC-18: Verifies the /login/ page title, confirms passwordInput uses type="password" (masked),
   * and confirms usernameInput is visible and enabled for user input.
   */
  test('TC-18 login page has correct title, masked password field, and enabled inputs', async ({
    page,
    loginPage
  }) => {
    await expect(page).toHaveTitle('Sign In - Talents Royale');
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.usernameInput).toBeEnabled();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  /**
   * TC-19: Intercepts POST /login/ as a safety net, clicks Login with empty fields,
   * and confirms the user remains on /login/ unauthenticated.
   */
  test('TC-19 submitting empty login form stays on /login/ without authenticating', async ({
    page,
    loginPage
  }) => {
    await page.route(/\/login\/?$/, async (route) => {
      if (route.request().method() === 'POST') {
        await route.abort();
        return;
      }
      await route.continue();
    });

    await loginPage.loginButton.click();
    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(loginPage.heading).toBeVisible();
  });

  /**
   * TC-20: Opens /signup/, verifies the page title, confirms all 5 FIELD_IDS inputs are visible,
   * and checks that both password fields (#id_password1 and #id_password2) mask input via type="password".
   */
  test('TC-20 signup page renders all fields and masks both password inputs', async ({
    page,
    signupPage
  }) => {
    await signupPage.open();
    await expect(page).toHaveTitle('Sign Up - Talents Royale');

    for (const id of FIELD_IDS) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }

    await expect(signupPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(signupPage.confirmPasswordInput).toHaveAttribute('type', 'password');
  });

  /**
   * TC-21: Aborts POST /signup/ in-browser, fills valid-format fields with mismatched passwords
   * and unchecked terms, submits, confirms 0 POSTs are sent, and verifies id_agree_to_terms is invalid.
   */
  test('TC-21 signup blocks submission when terms checkbox is unchecked even with filled inputs', async ({
    page,
    signupPage
  }) => {
    const postUrls = [];
    await page.route(/\/signup\/?$/, async (route) => {
      if (route.request().method() === 'POST') {
        postUrls.push(route.request().url());
        await route.abort();
        return;
      }
      await route.continue();
    });

    await signupPage.open();
    await signupPage.fillForm({
      username: 'qa_mismatch_user_2026',
      email: 'qa_mismatch_2026@example.com',
      password: 'TestPass123!',
      confirmPassword: 'DifferentPass456!',
      agreeToTerms: false
    });
    await signupPage.submit();

    const state = await signupPage.validationState();
    expect(state.id_agree_to_terms.valid).toBe(false);
    expect(state.id_agree_to_terms.message.trim()).not.toBe('');
    expect(postUrls).toHaveLength(0);
  });

  /**
   * TC-22: Verifies keyboard Tab navigation on /login/: focuses usernameInput, presses Tab,
   * and confirms focus moves to another interactive element (passwordInput).
   */
  test('TC-22 keyboard Tab key advances focus across login form controls', async ({
    page,
    loginPage
  }) => {
    await loginPage.usernameInput.focus();
    const firstTag = await page.evaluate(() => document.activeElement?.getAttribute('name') || document.activeElement?.tagName);

    await page.keyboard.press('Tab');
    const secondTag = await page.evaluate(() => document.activeElement?.getAttribute('name') || document.activeElement?.tagName);

    expect(firstTag).toBeTruthy();
    expect(secondTag).toBeTruthy();
    expect(secondTag).not.toBe(firstTag);
  });

  /**
   * TC-23: Semantic & accessibility audit across /, /finale-royale/, /login/, and /signup/:
   * confirms every page has a non-empty document title, a visible H1 heading, and visible nav links.
   */
  test('TC-23 core pages expose non-empty title, visible H1 heading, and nav links', async ({
    page,
    homePage,
    navComponent
  }) => {
    await expect(homePage.heading).toBeVisible();

    for (const path of ['/', '/finale-royale/', '/login/', '/signup/']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const title = await page.title();
      expect(title.trim().length, `Title missing on ${path}`).toBeGreaterThan(0);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(navComponent.navLinks.first()).toBeVisible();
    }
  });
});

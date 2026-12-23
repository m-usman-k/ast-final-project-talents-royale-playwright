const { BasePage } = require('./BasePage');

/**
 * LoginPage: Models /login/ with locators for username, password, Remember Me checkbox,
 * submit button (role + XPath), and error alert containers.
 */
class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1, name: 'Signin', exact: true });
    this.usernameInput = page.getByPlaceholder('Username or Email');
    this.passwordInput = page.getByPlaceholder('Password', { exact: true });
    this.rememberCheckbox = page.getByLabel('Remember me');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.submitButtonXPath = page.locator('xpath=//form//button[@type="submit"]');
    this.errorAlert = page.locator('.alert.alert-error');
    this.formErrors = page.locator('.form-errors');
  }

  /** Navigates to /login/. */
  async open() {
    await this.gotoPath('/login/');
  }

  /** Idempotently checks or unchecks the 'Remember me' checkbox. */
  async toggleRememberMe(checked = true) {
    if (checked) {
      await this.rememberCheckbox.check();
    } else {
      await this.rememberCheckbox.uncheck();
    }
  }

  /**
   * Fills credentials and submits the login form.
   * Registers waitForResponse BEFORE click() to avoid missing a fast POST /login/ response.
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);

    const loginResponse = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /^\/login\/?$/.test(new URL(response.url()).pathname),
      { timeout: 60_000 }
    );

    await this.loginButton.click();
    await loginResponse;
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { LoginPage };

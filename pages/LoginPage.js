const { BasePage } = require('./BasePage');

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

  async open() {
    await this.gotoPath('/login/');
  }

  async toggleRememberMe(checked = true) {
    if (checked) {
      await this.rememberCheckbox.check();
    } else {
      await this.rememberCheckbox.uncheck();
    }
  }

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

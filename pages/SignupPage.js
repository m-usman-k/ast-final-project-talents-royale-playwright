const { BasePage } = require('./BasePage');

/** All five HTML input IDs validated on the /signup/ form. */
const FIELD_IDS = [
  'id_username',
  'id_email',
  'id_password1',
  'id_password2',
  'id_agree_to_terms'
];

/**
 * SignupPage: Models /signup/ with form field locators and HTML5 Constraint Validation inspection.
 */
class SignupPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1, name: 'Signup', exact: true });
    this.formXPath = page.locator('xpath=//form[.//input[@id="id_username"]]');
    this.usernameInput = page.locator('#id_username');
    this.emailInput = page.locator('#id_email');
    this.passwordInput = page.locator('#id_password1');
    this.confirmPasswordInput = page.locator('#id_password2');
    this.termsCheckbox = page.locator('#id_agree_to_terms');
    this.signUpButton = page.getByRole('button', { name: 'Sign Up', exact: true });
  }

  /** Navigates to /signup/. */
  async open() {
    await this.gotoPath('/signup/');
  }

  /** Populates all signup fields from a test-data row and checks terms if agreeToTerms is true. */
  async fillForm(row) {
    await this.usernameInput.fill(row.username);
    await this.emailInput.fill(row.email);
    await this.passwordInput.fill(row.password);
    await this.confirmPasswordInput.fill(row.confirmPassword);

    if (row.agreeToTerms) {
      await this.termsCheckbox.check();
    }
  }

  /** Clicks the Sign Up submit button. */
  async submit() {
    await this.signUpButton.click();
  }

  /** Evaluates native HTML5 validity.valid and validationMessage for all FIELD_IDS in the browser. */
  async validationState() {
    return this.page.evaluate((ids) => {
      const state = {};

      for (const id of ids) {
        const field = document.getElementById(id);
        state[id] = {
          valid: field.validity.valid,
          message: field.validationMessage
        };
      }

      return state;
    }, FIELD_IDS);
  }
}

module.exports = { FIELD_IDS, SignupPage };

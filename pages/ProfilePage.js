const { BasePage } = require('./BasePage');

/**
 * ProfilePage: Models the authenticated user settings page (/profile?tab=settings),
 * providing locators for the @handle heading, welcome banner, and logout link.
 */
class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('h1').first();
    this.successAlert = page.locator('.alert.alert-success');
    this.logoutLink = page.locator('a.save-button[href="/logout"]');
  }

  /** Navigates to /profile?tab=settings. */
  async openSettings() {
    await this.gotoPath('/profile?tab=settings');
  }

  /** Clicks the logout link (/logout) and waits for DOMContentLoaded. */
  async logout() {
    await this.logoutLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { ProfilePage };

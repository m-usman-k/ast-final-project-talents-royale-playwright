const { BasePage } = require('./BasePage');

class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('h1').first();
    this.successAlert = page.locator('.alert.alert-success');
    this.logoutLink = page.locator('a.save-button[href="/logout"]');
  }

  async openSettings() {
    await this.gotoPath('/profile?tab=settings');
  }

  async logout() {
    await this.logoutLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { ProfilePage };

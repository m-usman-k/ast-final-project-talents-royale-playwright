class NavigationComponent {
  constructor(page) {
    this.page = page;
    this.navLinks = page.locator('header a, nav a');
    this.homeNavLink = page.locator('xpath=//a[@href="/"]');
    this.loginNavLink = page.locator('xpath=//a[contains(@href, "/login")]');
    this.signupNavLink = page.locator('xpath=//a[contains(@href, "/signup")]');
  }

  async navigateTo(path) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { NavigationComponent };

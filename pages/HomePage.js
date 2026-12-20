const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1, name: 'ROOKIE ARENA' });
    this.closureHeading = page.getByRole('heading', {
      level: 2,
      name: 'ARENAS CLOSED FOR FINALE ROYALE!',
      exact: true
    });
    this.closureCard = this.closureHeading.locator('..');
    this.closureCardXPath = page.locator(
      'xpath=//h2[normalize-space()="ARENAS CLOSED FOR FINALE ROYALE!"]/parent::*'
    );
    this.reopenNotice = this.closureCard.locator('p').last();
    this.finaleCta = page.getByRole('link', { name: /GO TO FINALE ROYALE/i });
    this.finaleCtaXPath = page.locator(
      'xpath=//a[@href="/finale-royale/" and contains(., "GO TO FINALE ROYALE")]'
    );
    this.errorAlert = page.locator('.alert.alert-error');
  }

  async open() {
    await this.gotoPath('/');
  }

  async hoverFinaleCta() {
    await this.finaleCta.hover({ force: true });
  }

  async goToFinale() {
    await this.finaleCta.click({ force: true, timeout: 60_000 });
    await this.page.waitForURL(/\/finale-royale\/?(?:\?.*)?$/, { timeout: 60_000 });
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { HomePage };

const { BasePage } = require('./BasePage');

/**
 * HomePage: Models the Talents Royale landing page (/).
 * Holds role, CSS, and XPath locators for the ROOKIE ARENA heading, closure card,
 * January 1, 2027 reopen notice, and GO TO FINALE ROYALE CTA link.
 */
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

  /** Opens the root home page (/). */
  async open() {
    await this.gotoPath('/');
  }

  /** Hovers over the Finale Royale CTA button (force: true bypasses decorative overlays). */
  async hoverFinaleCta() {
    await this.finaleCta.hover({ force: true });
  }

  /** Clicks the Finale Royale CTA link and waits for navigation to /finale-royale/. */
  async goToFinale() {
    await this.finaleCta.click({ force: true, timeout: 60_000 });
    await this.page.waitForURL(/\/finale-royale\/?(?:\?.*)?$/, { timeout: 60_000 });
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { HomePage };

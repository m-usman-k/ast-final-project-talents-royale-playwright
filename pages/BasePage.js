class BasePage {
  constructor(page) {
    this.page = page;
  }

  async gotoPath(path) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('domcontentloaded');
  }

  async waitForFonts() {
    await this.page.evaluate(() => document.fonts.ready);
  }

  async getHorizontalOverflow() {
    return this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth
    }));
  }

  async reloadPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async goBack() {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  async goForward() {
    await this.page.goForward({ waitUntil: 'domcontentloaded' });
  }
}

module.exports = { BasePage };

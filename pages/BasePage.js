/**
 * BasePage: Shared parent Page Object Model providing common navigation,
 * web-font synchronization, horizontal overflow checks, and browser history helpers.
 */
class BasePage {
  constructor(page) {
    this.page = page;
  }

  /** Navigates to a relative path (resolved against baseURL) and waits for DOMContentLoaded. */
  async gotoPath(path) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Waits for document.fonts.ready in the browser before visual baseline screenshots. */
  async waitForFonts() {
    await this.page.evaluate(() => document.fonts.ready);
  }

  /** Measures scrollWidth vs. innerWidth in the browser to detect horizontal overflow. */
  async getHorizontalOverflow() {
    return this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth
    }));
  }

  /** Reloads the current page and waits for DOMContentLoaded. */
  async reloadPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  /** Navigates one step back in browser history and waits for DOMContentLoaded. */
  async goBack() {
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  /** Navigates one step forward in browser history and waits for DOMContentLoaded. */
  async goForward() {
    await this.page.goForward({ waitUntil: 'domcontentloaded' });
  }
}

module.exports = { BasePage };

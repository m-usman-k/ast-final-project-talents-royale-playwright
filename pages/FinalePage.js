const { BasePage } = require('./BasePage');

/**
 * FinalePage: Models /finale-royale/, including the live countdown timer (#finale-countdown),
 * Total Members info card, contestant leaderboard rows, and guest 'Login to Vote' buttons.
 */
class FinalePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('h1.finale-title-content');
    this.leaderboardHeading = page.getByRole('heading', {
      level: 2,
      name: /FINALE CONTESTANTS/
    });
    this.leaderboardHeadingXPath = page.locator(
      'xpath=//h2[contains(normalize-space(), "FINALE CONTESTANTS")]'
    );
    this.infoItems = page.locator('.info-bar .info-item');
    this.totalMembers = this.infoItems
      .filter({ hasText: 'Total Members' })
      .locator('.info-value');
    this.countdown = page.locator('#finale-countdown');
    this.leaderboard = page.locator('.leaderboard-container');
    this.rows = page.locator('#finale-leaderboard-body .finale-participant-item');
    this.voteButtons = this.rows.getByRole('button', {
      name: 'Login to Vote',
      exact: true
    });
  }

  /** Navigates directly to /finale-royale/. */
  async open() {
    await this.gotoPath('/finale-royale/');
  }

  /** Waits for the Finale heading to be visible and #finale-countdown to replace 'Loading...'. */
  async waitForReady() {
    await this.heading.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => {
      const countdown = document.querySelector('#finale-countdown');
      return countdown && !/^Loading/i.test(countdown.textContent.trim());
    });
  }

  /** Reads and parses the Total Members count from the top info bar as a Number. */
  async getTotalMembers() {
    return Number((await this.totalMembers.innerText()).trim());
  }

  /** Clicks the first guest 'Login to Vote' button and waits for redirect to /login/. */
  async clickGuestVote() {
    await this.voteButtons.first().click({ force: true });
    await this.page.waitForURL(/\/login\/?$/);
  }
}

module.exports = { FinalePage };

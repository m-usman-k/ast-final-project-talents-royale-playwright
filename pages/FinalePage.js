const { BasePage } = require('./BasePage');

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

  async open() {
    await this.gotoPath('/finale-royale/');
  }

  async waitForReady() {
    await this.heading.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => {
      const countdown = document.querySelector('#finale-countdown');
      return countdown && !/^Loading/i.test(countdown.textContent.trim());
    });
  }

  async getTotalMembers() {
    return Number((await this.totalMembers.innerText()).trim());
  }

  async clickGuestVote() {
    await this.voteButtons.first().click({ force: true });
    await this.page.waitForURL(/\/login\/?$/);
  }
}

module.exports = { FinalePage };

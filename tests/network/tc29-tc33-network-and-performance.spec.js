const { test, expect } = require('../../fixtures/appFixtures');

function buildMockFinaleHtml({ totalMembers, countdownText, rowsHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Finale Royale - Talents Royale</title></head>
<body>
  <h1 class="finale-title-content">Finale Royale</h1>
  <div class="info-bar">
    <div class="info-item"><span>Total Members</span><div class="info-value">${totalMembers}</div></div>
    <div class="info-item"><span>Status</span><div id="finale-countdown">${countdownText}</div></div>
  </div>
  <section class="leaderboard-container">
    <h2>FINALE CONTESTANTS</h2>
    <div id="finale-leaderboard-body">${rowsHtml}</div>
  </section>
</body>
</html>`;
}

test.describe('Network Edge Cases, Third-Party Blocking & Runtime Stability @mock @performance @regression @ui', () => {
  /**
   * TC-29: Mocks GET /finale-royale/ with an empty leaderboard (0 contestants, Total Members = 0)
   * and verifies FinalePage parses 0 total members and 0 participant rows.
   */
  test('TC-29 mocks empty Finale Royale leaderboard with 0 members', async ({
    page,
    finalePage
  }) => {
    const emptyHtml = buildMockFinaleHtml({
      totalMembers: 0,
      countdownText: '01d 02h 03m 04s',
      rowsHtml: ''
    });

    await page.route('**/finale-royale/', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: emptyHtml });
        return;
      }
      await route.continue();
    });

    await finalePage.open();
    await finalePage.waitForReady();
    expect(await finalePage.getTotalMembers()).toBe(0);
    await expect(finalePage.rows).toHaveCount(0);
  });

  /**
   * TC-30: Mocks GET /finale-royale/ with #finale-countdown set to 'Tournament Ended'
   * and verifies waitForReady() resolves and displays the ended state cleanly.
   */
  test('TC-30 mocks Finale Royale countdown in Tournament Ended state', async ({
    page,
    finalePage
  }) => {
    const endedHtml = buildMockFinaleHtml({
      totalMembers: 1,
      countdownText: 'Tournament Ended',
      rowsHtml:
        '<div class="finale-participant-item"><span>Champion One</span><span>500 votes</span><button type="button">Login to Vote</button></div>'
    });

    await page.route('**/finale-royale/', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: endedHtml });
        return;
      }
      await route.continue();
    });

    await finalePage.open();
    await finalePage.waitForReady();
    await expect(finalePage.countdown).toHaveText('Tournament Ended');
    await expect(finalePage.rows).toHaveCount(1);
  });

  /**
   * TC-31: Stateful mock on POST /api/vote/ returning 403 Forbidden JSON on the first call
   * and 429 Too Many Requests JSON on the second, triggered via in-page fetch() + waitForResponse().
   */
  test('TC-31 mocks POST /api/vote/ 403 Forbidden and 429 Rate Limited responses', async ({
    page,
    homePage
  }) => {
    await expect(homePage.heading).toBeVisible();

    let callCount = 0;
    await page.route('**/api/vote/', async (route) => {
      callCount += 1;
      if (callCount === 1) {
        await route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Authentication required' })
        });
        return;
      }
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Rate limit exceeded' })
      });
    });

    const p403 = page.waitForResponse((r) => r.url().includes('/api/vote/') && r.status() === 403);
    const res403 = await page.evaluate(async () => {
      const r = await fetch('/api/vote/', { method: 'POST', body: '{}' });
      return { status: r.status, body: await r.json() };
    });
    await p403;
    expect(res403.status).toBe(403);
    expect(res403.body.error).toBe('Authentication required');

    const p429 = page.waitForResponse((r) => r.url().includes('/api/vote/') && r.status() === 429);
    const res429 = await page.evaluate(async () => {
      const r = await fetch('/api/vote/', { method: 'POST', body: '{}' });
      return { status: r.status, body: await r.json() };
    });
    await p429;
    expect(res429.status).toBe(429);
    expect(res429.body.error).toBe('Rate limit exceeded');
  });

  /**
   * TC-32: Verifies the blockHeavyThirdParties auto-fixture by monitoring network responses on /
   * and confirming zero 200 responses succeed from blocked analytics/video domains.
   */
  test('TC-32 blockHeavyThirdParties prevents blocked tracker domains from succeeding', async ({
    page,
    homePage
  }) => {
    const blockedRegex =
      /youtube\.com|ytimg\.com|googletagmanager\.com|google-analytics\.com|doubleclick\.net|jnn-pa\.googleapis\.com/;
    const succeededBlocked = [];

    page.on('response', (res) => {
      if (blockedRegex.test(res.url())) {
        succeededBlocked.push(res.url());
      }
    });

    await homePage.open();
    await expect(homePage.heading).toBeVisible();
    expect(succeededBlocked).toHaveLength(0);
  });

  /**
   * TC-33: Attaches a pageerror listener and navigates across /, /finale-royale/, /login/,
   * and /signup/ to confirm zero uncaught JavaScript runtime errors occur.
   */
  test('TC-33 core pages load with zero uncaught JavaScript pageerror exceptions', async ({
    page,
    homePage
  }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await expect(homePage.heading).toBeVisible();
    for (const path of ['/finale-royale/', '/login/', '/signup/']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible();
    }

    expect(errors, `Uncaught page errors: ${errors.join('; ')}`).toHaveLength(0);
  });
});

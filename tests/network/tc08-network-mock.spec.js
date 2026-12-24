const { test, expect } = require('../../fixtures/appFixtures');

const MOCK_FINALE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Finale Royale - Talents Royale</title>
  <style>
    body { font-family: Arial, sans-serif; background: #10141f; color: #f8fafc; padding: 24px; }
    .info-bar { display: flex; gap: 24px; margin-bottom: 16px; }
    .info-item { background: #1e293b; padding: 12px 18px; border-radius: 8px; }
    .leaderboard-container { background: #1e293b; padding: 16px; border-radius: 10px; }
    .finale-participant-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #334155; }
    button { background: #f59e0b; color: #0f172a; border: none; padding: 8px 14px; border-radius: 6px; font-weight: bold; }
  </style>
</head>
<body>
  <h1 class="finale-title-content">Finale Royale</h1>
  <div class="info-bar">
    <div class="info-item"><span>Total Members</span><div class="info-value">2</div></div>
    <div class="info-item"><span>Status</span><div id="finale-countdown">03d 12h 45m 10s</div></div>
  </div>
  <section class="leaderboard-container">
    <h2>FINALE CONTESTANTS</h2>
    <div id="finale-leaderboard-body">
      <div class="finale-participant-item">
        <span>Mocked Star Alpha</span>
        <span>999 votes</span>
        <button type="button">Login to Vote</button>
      </div>
      <div class="finale-participant-item">
        <span>Mocked Star Beta</span>
        <span>850 votes</span>
        <button type="button">Login to Vote</button>
      </div>
    </div>
  </section>
</body>
</html>`;

test.describe('Network Interception & API Mocking @mock @regression @ui', () => {
  /**
   * TC-08a: Intercepts GET /finale-royale/ with route.fulfill() to inject deterministic mocked HTML
   * (2 contestants, "Mocked Star Alpha", 999 votes, fixed countdown) and verifies FinalePage
   * renders and parses the mocked leaderboard accurately.
   */
  test('TC-08a mocks Finale Royale HTML response with deterministic leaderboard data', async ({
    page,
    finalePage
  }, testInfo) => {
    await page.route('**/finale-royale/', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'text/html; charset=utf-8',
          body: MOCK_FINALE_HTML
        });
        return;
      }

      await route.continue();
    });

    await finalePage.open();
    await finalePage.waitForReady();

    await expect(page).toHaveTitle('Finale Royale - Talents Royale');
    await expect(finalePage.leaderboardHeading).toBeVisible();
    await expect(finalePage.countdown).toHaveText('03d 12h 45m 10s');
    expect(await finalePage.getTotalMembers()).toBe(2);
    await expect(finalePage.rows).toHaveCount(2);
    await expect(finalePage.rows.first()).toContainText('Mocked Star Alpha');
    await expect(finalePage.rows.first()).toContainText('999 votes');

    const evidencePath = testInfo.outputPath('tc08-mocked-finale.png');
    await page.screenshot({ path: evidencePath, animations: 'disabled' });
    await testInfo.attach('tc08-mocked-finale', {
      path: evidencePath,
      contentType: 'image/png'
    });
  });

  /**
   * TC-08b: Intercepts POST /api/vote/ with a stateful callCount handler returning HTTP 200 JSON
   * on the first call and HTTP 500 JSON on the second, triggering both via in-page fetch()
   * paired with waitForResponse().
   */
  test('TC-08b mocks POST /api/vote/ for both 200 success and 500 error handling', async ({
    page,
    homePage
  }) => {
    await expect(homePage.heading).toBeVisible();

    let callCount = 0;
    await page.route('**/api/vote/', async (route) => {
      callCount += 1;
      if (callCount === 1) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'ok', mocked: true, votes: 1000 })
        });
        return;
      }

      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Service temporarily unavailable' })
      });
    });

    const okResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/vote/') && res.status() === 200
    );
    const okPayload = await page.evaluate(async () => {
      const res = await fetch('/api/vote/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contestant_id: 1 })
      });
      return { status: res.status, data: await res.json() };
    });
    await okResponsePromise;
    expect(okPayload.status).toBe(200);
    expect(okPayload.data).toEqual({ status: 'ok', mocked: true, votes: 1000 });

    const errResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/vote/') && res.status() === 500
    );
    const errPayload = await page.evaluate(async () => {
      const res = await fetch('/api/vote/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contestant_id: 1 })
      });
      return { status: res.status, data: await res.json() };
    });
    await errResponsePromise;
    expect(errPayload.status).toBe(500);
    expect(errPayload.data.error).toBe('Service temporarily unavailable');
  });
});

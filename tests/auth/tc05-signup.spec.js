const { test, expect } = require('../../fixtures/appFixtures');
const { FIELD_IDS } = require('../../pages/SignupPage');
const signupValidationData = require('../../test-data/signup-validation.json');

test.describe('Signup Client-Side Validation & POST Interception @validation @negative @ddt', () => {
  /**
   * TC-05: Intercepts and aborts any POST /signup/ request so no real accounts are ever created,
   * then loops through test-data/signup-validation.json (SV-01 to SV-03) inside test.step() blocks
   * to verify native HTML5 validity.valid and validationMessage block invalid submissions in the
   * browser with 0 POST requests sent.
   */
  test('TC-05 invalid signup data is blocked in the browser without a POST @validation @negative @ddt', async ({
    page,
    signupPage
  }, testInfo) => {
    const submittedPosts = [];

    await page.route(/\/signup\/?$/, async (route) => {
      if (route.request().method() === 'POST') {
        submittedPosts.push(route.request().url());
        await route.abort();
        return;
      }

      await route.continue();
    });

    for (const row of signupValidationData) {
      await test.step(`${row.id} ${row.scenario}`, async () => {
        await signupPage.open();
        await expect(signupPage.heading).toBeVisible();
        await expect(signupPage.formXPath).toBeVisible();

        await signupPage.fillForm(row);
        await signupPage.submit();

        const state = await signupPage.validationState();

        for (const fieldId of FIELD_IDS) {
          const shouldBeInvalid = row.invalidFields.includes(fieldId);
          expect(state[fieldId].valid, `${fieldId} validity for ${row.id}`).toBe(
            !shouldBeInvalid
          );

          if (shouldBeInvalid) {
            expect(state[fieldId].message.trim(), `${fieldId} message for ${row.id}`)
              .not.toBe('');
          }
        }

        await expect(page).toHaveURL(/\/signup\/$/);
        expect(submittedPosts, `${row.id} must not send a POST request`).toHaveLength(0);
      });
    }

    const evidencePath = testInfo.outputPath('tc05-signup-validation.png');
    await page.screenshot({
      path: evidencePath,
      fullPage: false,
      animations: 'disabled'
    });
    await testInfo.attach('tc05-signup-validation', {
      path: evidencePath,
      contentType: 'image/png'
    });
  });
});

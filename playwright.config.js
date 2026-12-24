/**
 * Playwright Test Configuration (playwright.config.js)
 * - Loads local .env credentials via Node's native process.loadEnvFile()
 * - Configures baseURL, timeouts (test 150s, navigation 60s, action 30s, expect 15s),
 *   reporters (HTML, list, JSON), and failure evidence (screenshot, video, trace)
 * - Defines 4 browser projects: chromium (full suite + video), firefox, webkit, mobile-chromium
 */
const fs = require('fs');
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envFile);
}

const baseURL = (process.env.BASE_URL || 'https://talentsroyale.com').replace(/\/$/, '');
const desktopViewport = { width: 1366, height: 768 };

module.exports = defineConfig({
  testDir: './tests',
  snapshotPathTemplate: '{testDir}/__screenshots__/{projectName}/{arg}{ext}',
  timeout: 150_000,
  expect: {
    timeout: 15_000
  },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],
  use: {
    baseURL,
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
        viewport: desktopViewport,
        launchOptions: {
          args: ['--hide-scrollbars']
        },
        video: {
          mode: 'on',
          size: { width: 1280, height: 720 }
        }
      }
    },
    {
      name: 'firefox',
      grepInvert: /@auth|@visual|@demo-fail/,
      use: {
        ...devices['Desktop Firefox'],
        browserName: 'firefox',
        viewport: desktopViewport
      }
    },
    {
      name: 'webkit',
      grepInvert: /@auth|@visual|@demo-fail/,
      use: {
        ...devices['Desktop Safari'],
        browserName: 'webkit',
        viewport: desktopViewport
      }
    },
    {
      name: 'mobile-chromium',
      grepInvert: /@auth|@visual|@demo-fail/,
      use: {
        ...devices['Pixel 7'],
        browserName: 'chromium',
        viewport: { width: 390, height: 844 }
      }
    }
  ]
});

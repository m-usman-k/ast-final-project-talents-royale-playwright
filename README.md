# Talents Royale: Playwright Automated Testing Framework

Automated testing framework built with **Playwright Test v1.66.0** (CommonJS) for **Talents Royale** (`https://talentsroyale.com`), implementing Page Object Model (POM), custom fixtures, data-driven testing, authentication session reuse, network interception and mocking, full CRUD API testing, visual regression, cross-browser and responsive testing, GitHub Actions CI/CD, and Playwright MCP / AI Agents (Planner, Generator, Healer).

## Project Structure
- `pages/`: 7 POM classes (`BasePage`, `HomePage`, `FinalePage`, `LoginPage`, `ProfilePage`, `SignupPage`, `NavigationComponent`) using CSS, XPath, and Role locators.
- `fixtures/appFixtures.js`: Custom Playwright fixtures and automatic third-party script blocker.
- `test-data/`: Externalized JSON datasets (`invalid-login.json`, `signup-validation.json`, `responsive-viewports.json`).
- `tests/`: 10 spec files (`seed`, `home`, `finale`, `login`, `signup`, `api`, `network-mock`, `responsive`, `codegen`, `ai-generated`) plus Chromium visual baseline.
- `docs/`: AI Planner test plan, Healer log, and Manual vs. AI comparison.
- `.github/agents/` and `.github/workflows/playwright.yml`: Official Playwright AI agent definitions and GitHub Actions CI pipeline.
- `.mcp.json`: Playwright MCP server configuration.

## Quick Start
```bash
npm install
npx playwright install chromium firefox webkit
copy .env.example .env   # Add TR_USERNAME and TR_PASSWORD
npx playwright test --list
npm test
npm run report
```

## Available Scripts
- `npm test`: Run full cross-browser suite (`chromium`, `firefox`, `webkit`, `mobile-chromium`)
- `npm run test:chromium`: Run all 16 tests on Chromium
- `npm run test:smoke`: Run `@smoke` tests
- `npm run test:api`: Run `@api` tests
- `npm run test:visual`: Run visual regression baseline check on Chromium
- `npm run test:responsive`: Run `@responsive` viewport tests
- `npm run test:ai`: Run `@ai` generated and healed tests
- `npm run codegen`: Launch Playwright Codegen against `https://talentsroyale.com`
- `npm run mcp`: Start Playwright MCP server
- `npm run report`: Open HTML test report

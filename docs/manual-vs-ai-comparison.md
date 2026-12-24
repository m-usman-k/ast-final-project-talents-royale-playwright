# Comparison: Manually Written vs. AI-Generated Test Scripts

| Dimension | Manually Written POM Tests (`ui/tc01-home.spec.js`, `auth/tc03-tc04-login.spec.js`, `api/tc06-tc07-api.spec.js`) | AI-Generated Tests (`ai/tc11-ai-generated.spec.js`, `ai/tc10-codegen.spec.js`) |
| :--- | :--- | :--- |
| **Architecture** | Strict Page Object Model (`pages/*`) + custom fixtures (`fixtures/appFixtures.js`) + externalized JSON data (`test-data/*`). | Flat or semi-structured inline test steps generated from `docs/ai-test-plan.md` via Playwright MCP / Planner / Generator. |
| **Locator Strategy** | Deliberate mix of semantic roles, stable IDs, CSS selectors, and explicit XPath locators centralized in POM classes. | Accessibility-first role locators (`getByRole`, `getByPlaceholder`); brittle selectors repaired automatically by Healer Agent. |
| **Creation Speed** | Slower initial setup (requires designing POM classes, fixtures, and datasets). | Very fast exploratory generation from natural-language plans or live browser sessions. |
| **Maintainability** | High: UI changes are updated in a single Page Object file rather than across multiple specs. | Medium: repeated locators across generated files require manual refactoring into POM classes for long-term scale. |
| **Complex Scenarios** | Excels at `storageState` auth reuse, `POST` interception, API `GET/POST/PUT/PATCH/DELETE` contracts, and visual baselines. | Excels at rapid smoke coverage, user journey discovery, and self-healing broken UI selectors. |
| **Best Use Case** | Core regression, authentication, API contracts, and CI/CD gates. | Rapid prototyping, exploratory test expansion, and regression recovery via the Healer Agent. |

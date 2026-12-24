# AI Planner Agent Test Plan: Talents Royale

**Generated via:** Playwright Test Planner Agent (`.github/agents/playwright-test-planner.agent.md`)  
**Seed File:** `tests/ai/seed.spec.js`  
**Target Application:** `https://talentsroyale.com`

## Application Map Discovered by Planner
1. **Home Page (`/`)**: Displays `ROOKIE ARENA` heading, `ARENAS CLOSED FOR FINALE ROYALE!` notice with reopen date (`January 1, 2027`), and primary CTA link `/finale-royale/`.
2. **Finale Royale (`/finale-royale/`)**: Displays `Finale Royale` heading, `Total Members` counter, live countdown timer (`#finale-countdown`), and `FINALE CONTESTANTS` leaderboard with `Login to Vote` guest guard buttons.
3. **Authentication (`/login/`, `/signup/`, `/profile?tab=settings`)**: Standard Django-backed login/signup forms with HTML5 client-side validation and `sessionid` cookie session management.

## Planned AI Test Scenarios
- **AI-01 (Home Closure & CTA Verification):** Verify `ROOKIE ARENA` heading, closure card, reopen date `January 1, 2027`, and `GO TO FINALE ROYALE` link.
- **AI-02 (Finale Leaderboard & Guest Guard):** Navigate to `/finale-royale/`, wait for countdown ready, verify leaderboard heading, and click `Login to Vote` to confirm redirect to `/login/`.
- **AI-03 (Navigation Link Discovery):** Confirm `/signup/` navigation link is visible from `/login/` using resilient XPath/role locators.

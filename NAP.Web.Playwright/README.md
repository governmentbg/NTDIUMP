# NAP.Web.Playwright

End-to-end Playwright tests for the **NAP** (Bulgarian National Access Point) interactive map portal.

## Prerequisites

- Node.js (LTS recommended)
- Network access to the test environment (the portal is hosted on an internal address — VPN may be required)

## Getting Started

### 1. Install dependencies and browsers

```bash
npm run setup
```

This runs `npm install` and downloads the Chromium build Playwright needs. If you only need the browser binaries (deps already installed), use `npm run install:browsers`.

### 2. Configure environment (required)

A `.env` file is **required** to run any Playwright command — `playwright.config.ts` will throw at startup if `BASE_URL` is missing. The repo ships with a tracked template at [`.env.example`](.env.example); the actual `.env` is gitignored so each contributor keeps their own copy.

Copy the template and adjust the URL if needed:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

`BASE_URL` **must end with a trailing slash** — it is used as Playwright's `baseURL`, and relative `page.goto('imap')` calls rely on it to resolve correctly. If you forget this step, you'll see:

```
Error: BASE_URL is not set. Create a .env file with BASE_URL=<portal url with trailing slash>.
```

## Running tests

| Command | What it does | When to use |
|---|---|---|
| `npm test` | Runs all tests headless on Chromium | Default — quickest way to verify everything passes |
| `npm run test:ui` | Opens Playwright's interactive UI runner | Best for development — pick tests, watch them step-by-step, time-travel through actions |
| `npm run test:headed` | Runs all tests with a visible browser | When you want to see the browser but don't need the UI runner |
| `npm run test:debug` | Runs with the Inspector attached, paused at the first action | Step through a failing test line by line |
| `npm run report` | Opens the last HTML report | After a run completes |
| `npm run codegen` | Records actions in a real browser and generates Playwright code | Prototype new flows or discover locators |

### Targeting specific tests

Pass any Playwright CLI flag after `--`:

```bash
# Run a single file
npm test -- 05-map-search.spec.ts

# Run tests whose title matches a pattern
npm test -- -g "Search bus stop"

# Combine flags
npm test -- --headed -g "weather"

# Serial execution (useful when investigating flakes)
npm test -- --workers=1

# Run a single test by line number
npm test -- 05-map-search.spec.ts:34
```

The same `--` syntax works with `test:headed`, `test:ui`, etc.

## Project layout

```
pages/      Page objects (entry points and high-level user flows)
map/        Map canvas interactions, feature actions, click coordinates
popups/     Popup managers and validators (search popup, map-feature popup, event details)
utils/      Shared helpers
tests/      Test specs
```

## CI

GitHub Actions runs the suite on push and pull request to `main` / `master` ([`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)). Note: the default `ubuntu-latest` runner cannot reach an internal-only host — a self-hosted runner or VPN action is needed for CI to actually exercise the portal.

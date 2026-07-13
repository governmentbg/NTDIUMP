import { test as base, Page } from "@playwright/test";

/**
 * Injects a mock authenticated user into the app by intercepting /api/user.
 * The app uses cookie-based auth — we mock the user info endpoint so tests
 * can run without a real login session.
 */

export type UserRole = "NAP_Admin" | "EIT_Admin" | "both" | "none";

export function mockUser(page: Page, roles: UserRole | string[]) {
  const roleList = Array.isArray(roles)
    ? roles
    : roles === "both"
      ? ["NAP_Admin", "EIT_Admin"]
      : roles === "none"
        ? []
        : [roles];

  return page.route("**/api/user", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: {
          userId: "test-user-id",
          username: "test.user",
          fullName: "Тест Потребител",
          email: "test@example.com",
          contactData: null,
          roles: roleList,
          permissions: [],
          organization: {
            id: null,
            name: null,
            idCode: null,
            nationality: null,
            type: { id: null, name: null },
          },
        },
      }),
    });
  });
}

export function mockUnauthenticated(page: Page) {
  return page.route("**/api/user", (route) => {
    route.fulfill({ status: 401, body: "" });
  });
}

/**
 * Intercepts a BFF endpoint and returns the provided JSON body.
 */
export function mockApi(
  page: Page,
  urlPattern: string | RegExp,
  body: unknown,
  status = 200
) {
  return page.route(urlPattern, (route) => {
    route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

/**
 * Navigate to a protected page and wait for the app to fully initialize.
 *
 * Problem: AuthContext fetches /api/user on mount. Until that resolves,
 * user=null => ProtectedRoute redirects to "/" before the target page renders.
 *
 * Solution: navigate to root first so AuthContext settles (the /api/user mock
 * is hit and resolved), then do a full page.goto to the target hash route.
 * By then React Router sees an authenticated user and renders the right page.
 */
export async function gotoPage(page: Page, route: string) {
  // Step 1: load root, wait for /api/user mock to be fulfilled
  await page.goto("/");
  // Wait for the user request to complete — the mock will respond synchronously
  await page.waitForResponse("**/api/user");
  // Wait for React to finish rendering auth state
  await page.waitForLoadState("networkidle");
  // Step 2: now navigate to the target — ProtectedRoute will find the user
  await page.goto(route);
  await page.waitForLoadState("networkidle");
}

export const test = base;
export { expect } from "@playwright/test";

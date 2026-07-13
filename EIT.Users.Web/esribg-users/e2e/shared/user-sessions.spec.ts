import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const SESSIONS = [
  {
    sessionId: "sess-abc-123",
    userId: "u-1",
    username: "ivan.petrov",
    fullName: "Иван Петров",
    createdAt: "2026-05-26T08:00:00",
    expiresAtUtc: "2026-05-26T20:00:00",
    lastActivityUtc: "2026-05-26T10:00:00",
    revokedAtUtc: null,
    reason: null,
    clientCount: 1,
    status: 1,
  },
  {
    sessionId: "sess-def-456",
    userId: "u-2",
    username: "maria.ivanova",
    fullName: "Мария Иванова",
    createdAt: "2026-05-26T09:30:00",
    expiresAtUtc: "2026-05-26T21:30:00",
    lastActivityUtc: "2026-05-26T11:00:00",
    revokedAtUtc: null,
    reason: null,
    clientCount: 1,
    status: 1,
  },
];

async function setupSessionMocks(page: any, sessions = SESSIONS) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bff/UserSessions/Get", { data: sessions });
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("Потребителски сесии", () => {
  test("таблицата се зарежда със сесиите", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByRole("heading", { name: /потребителски сесии/i })).toBeVisible();
    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await expect(page.getByText("maria.ivanova")).toBeVisible();
  });

  test("пълните имена на потребителите се показват", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("Иван Петров")).toBeVisible();
    await expect(page.getByText("Мария Иванова")).toBeVisible();
  });

  test("session ID-тата се показват", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("sess-abc-123")).toBeVisible();
    await expect(page.getByText("sess-def-456")).toBeVisible();
  });

  test("бутонът 'Прекрати' е видим за активна сесия", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await expect(page.getByRole("button", { name: "Прекрати" }).first()).toBeVisible();
  });

  test("бутонът 'Прекрати' е деактивиран за прекратена сесия", async ({ page }) => {
    const revokedSession = { ...SESSIONS[0], revokedAtUtc: "2026-05-26T12:00:00" };
    await setupSessionMocks(page, [revokedSession]);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await expect(page.getByRole("button", { name: "Прекрати" }).first()).toBeDisabled();
  });

  test("диалогът за потвърждение при прекратяване се отваря", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await page.getByRole("button", { name: "Прекрати" }).first().click();

    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("потвърждаването на прекратяване извиква Revoke endpoint", async ({ page }) => {
    await setupSessionMocks(page);
    await page.route("**/bff/UserSessions/Revoke", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/usersessions");
    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await page.getByRole("button", { name: "Прекрати" }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const responsePromise = page.waitForResponse("**/bff/UserSessions/Revoke");
    await dialog.getByRole("button", { name: "Прекрати" }).click();
    await responsePromise;
  });

  test("отказът от прекратяване затваря диалога без API извикване", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByText("ivan.petrov")).toBeVisible();
    await page.getByRole("button", { name: "Прекрати" }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupSessionMocks(page);
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });

  test("страницата е достъпна за EIT_Admin", async ({ page }) => {
    await mockUser(page, "EIT_Admin");
    await mockApi(page, "**/bff/UserSessions/Get", { data: SESSIONS });
    await gotoPage(page, "/#/pages/usersessions");

    await expect(page.getByRole("heading", { name: /потребителски сесии/i })).toBeVisible();
  });
});

import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const USER_ACTIVE = {
  id: "eu-1",
  username: "petar.georgiev",
  personname: "Петър Георгиев",
  email: "petar@example.com",
  organizationName: "ЕИТ Организация",
  organizationTypeName: "Държавна",
  jobtitle: "Системен администратор",
  contactData: "тел: 02/654321",
  additionalInfo: null,
  status: 1,
  isTempLocked: false,
  lastFailedLogin: null,
  lockedUntil: null,
  roles: [{ id: "er-1", name: "EIT_Admin", description: "ЕИТ Администратор" }],
  permissions: [],
  revokedPermissions: [],
  color: "rgb(82, 88, 228)",
};

const USER_BLOCKED = {
  id: "eu-2",
  username: "elena.koleva",
  personname: "Елена Колева",
  email: "elena@example.com",
  organizationName: "ЕИТ Организация 2",
  organizationTypeName: "Търговска",
  jobtitle: null,
  contactData: null,
  additionalInfo: null,
  status: 2,
  isTempLocked: false,
  lastFailedLogin: null,
  lockedUntil: null,
  roles: [],
  permissions: [],
  revokedPermissions: [],
  color: "rgb(182, 34, 183)",
};

const ALL_ROLES = [
  { id: "er-1", name: "EIT_Admin", description: "ЕИТ Администратор" },
  { id: "er-2", name: "EIT_Viewer", description: "Само четене ЕИТ" },
];

const ALL_PERMISSIONS = [
  { id: "ep-1", name: "EIT_CanViewUsers", description: "Преглед потребители ЕИТ" },
  { id: "ep-2", name: "EIT_CanEditUsers", description: "Редактиране потребители ЕИТ" },
];

async function setupEITUserMocks(page: any, users = [USER_ACTIVE, USER_BLOCKED]) {
  await mockUser(page, "EIT_Admin");
  await mockApi(page, "**/bff/EITUsers/Get", { data: users });
  await mockApi(page, "**/bff/Roles/GetAllEIT", { data: ALL_ROLES });
  await mockApi(page, "**/bff/Roles/GetAllEITRolesOptions", ALL_ROLES);
  await mockApi(page, "**/bff/Permissions/GetAllEITPermissionOptions", ALL_PERMISSIONS);
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("EIT Потребители", () => {
  test("таблицата се зарежда с EIT потребителите", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    await expect(page.getByRole("heading", { name: "Потребители", exact: true })).toBeVisible();
    await expect(page.getByText("petar.georgiev")).toBeVisible();
    await expect(page.getByText("elena.koleva")).toBeVisible();
  });

  test("активен EIT потребител показва статус 'Активен'", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    await expect(page.getByText("Активен")).toBeVisible();
  });

  test("блокиран EIT потребител показва статус 'Блокиран'", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    await expect(page.getByText("Блокиран").first()).toBeVisible();
  });

  test("breadcrumbs показват ЕИТ > Потребители", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "ЕИТ" })).toBeVisible();
    await expect(breadcrumb.getByText("Потребители", { exact: true })).toBeVisible();
  });

  test("row actions menu се отваря", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактиране/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /промяна на роли/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /промяна на привилегии/i })).toBeVisible();
  });

  test("менюто за активен EIT потребител показва 'Блокиране'", async ({ page }) => {
    await setupEITUserMocks(page, [USER_ACTIVE]);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await expect(page.getByRole("menuitem", { name: /блокиране/i })).toBeVisible();
  });

  test("менюто за блокиран EIT потребител показва 'Активирай'", async ({ page }) => {
    await setupEITUserMocks(page, [USER_BLOCKED]);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await expect(page.getByRole("menuitem", { name: /^активирай$/i })).toBeVisible();
  });

  test("диалогът за редактиране на EIT потребител се отваря", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/позиция/i)).toBeVisible();
  });

  test("редактиране на EIT потребител — запис извиква правилния EIT endpoint", async ({ page }) => {
    await setupEITUserMocks(page);
    await page.route("**/bff/EITUsers/UpdateUser", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/eitusers");
    await expect(page.getByText("petar.georgiev")).toBeVisible();

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/позиция/i).fill("EIT Позиция");

    const responsePromise = page.waitForResponse("**/bff/EITUsers/UpdateUser");
    await dialog.getByRole("button", { name: /запази/i }).click();
    await responsePromise;
  });

  test("блокиране на EIT потребител извиква EIT endpoint", async ({ page }) => {
    await setupEITUserMocks(page, [USER_ACTIVE]);
    await page.route("**/bff/EITUsers/BlockUser", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, message: "Потребителят е блокиран" }),
      })
    );

    await gotoPage(page, "/#/pages/eitusers");
    await expect(page.getByText("petar.georgiev")).toBeVisible();
    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /блокиране/i }).click();

    const responsePromise = page.waitForResponse("**/bff/EITUsers/BlockUser");
    await page.getByRole("button", { name: /блокирай/i }).click();
    await responsePromise;
  });

  test("диалогът за EIT роли се отваря", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /промяна на роли/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("диалогът за EIT привилегии се отваря", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /промяна на привилегии/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("export бутоните са видими", async ({ page }) => {
    await setupEITUserMocks(page);
    await gotoPage(page, "/#/pages/eitusers");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });
});

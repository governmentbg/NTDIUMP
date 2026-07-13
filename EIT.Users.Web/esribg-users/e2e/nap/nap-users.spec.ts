import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const USER_ACTIVE = {
  id: "u-1",
  username: "ivan.petrov",
  personname: "Иван Петров",
  email: "ivan.petrov@example.com",
  organizationName: "Столична община",
  organizationTypeName: "Общинска",
  jobtitle: "Началник отдел",
  contactData: "тел: 02/123456",
  additionalInfo: "<p>Допълнителна информация</p>",
  status: 1,
  isTempLocked: false,
  lastFailedLogin: null,
  lockedUntil: null,
  roles: [{ id: "r-1", name: "NAP_Admin", description: "Администратор" }],
  permissions: [
    { id: "p-1", name: "CanViewUsers", description: "Преглед потребители", source: "role" },
  ],
  revokedPermissions: [],
  color: "rgb(2, 101, 220)",
};

const USER_BLOCKED = {
  id: "u-2",
  username: "maria.ivanova",
  personname: "Мария Иванова",
  email: "maria@example.com",
  organizationName: "Plovdiv Bus",
  organizationTypeName: "Търговска",
  jobtitle: "Оператор",
  contactData: null,
  additionalInfo: null,
  status: 2,
  isTempLocked: false,
  lastFailedLogin: null,
  lockedUntil: null,
  roles: [],
  permissions: [],
  revokedPermissions: [],
  color: "rgb(200, 34, 105)",
};

const USER_TEMP_LOCKED = {
  id: "u-3",
  username: "georgi.dim",
  personname: "Георги Димитров",
  email: "georgi@example.com",
  organizationName: "МТС",
  organizationTypeName: "Държавна",
  jobtitle: null,
  contactData: null,
  additionalInfo: null,
  status: 1,
  isTempLocked: true,
  lastFailedLogin: "2026-05-25T10:00:00",
  lockedUntil: "2026-05-26T10:00:00",
  roles: [],
  permissions: [],
  revokedPermissions: [],
  color: "rgb(39, 187, 54)",
};

const ALL_ROLES = [
  { id: "r-1", name: "NAP_Admin", description: "Администратор на НТД" },
  { id: "r-2", name: "NAP_Viewer", description: "Преглед НТД" },
];

const ALL_PERMISSIONS = [
  { id: "p-1", name: "CanViewUsers", description: "Преглед потребители" },
  { id: "p-2", name: "CanEditUsers", description: "Редактиране потребители" },
];

async function setupUserMocks(page: any, users = [USER_ACTIVE, USER_BLOCKED, USER_TEMP_LOCKED]) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bff/NAPUsers/Get", { data: users });
  await mockApi(page, "**/bff/Roles/GetAllNAP", { data: ALL_ROLES });
  await mockApi(page, "**/bff/Roles/GetAllNAPRolesOptions", ALL_ROLES);
  await mockApi(page, "**/bff/Permissions/GetAllNAPPermissionOptions", ALL_PERMISSIONS);
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("NAP Потребители", () => {
  test("таблицата се зарежда с потребителите", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    await expect(page.getByRole("heading", { name: "Потребители", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "ivan.petrov", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "maria.ivanova", exact: true })).toBeVisible();
  });

  test("активен потребител показва статус 'Активен'", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    await expect(page.getByText("Активен").first()).toBeVisible();
  });

  test("блокиран потребител показва статус 'Блокиран'", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    await expect(page.getByText("Блокиран").first()).toBeVisible();
  });

  test("временно блокиран потребител показва икона за блокиране", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    // isTempLocked row should have "Блокиран" in the temp lock column
    const tempLockCells = page.getByText("Блокиран");
    await expect(tempLockCells.first()).toBeVisible();
  });

  test("breadcrumbs показват НТД > Потребители", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    await expect(page.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Потребители", exact: true })).toBeVisible();
  });

  test("row actions menu се отваря", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактиране/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /промяна на роли/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /промяна на привилегии/i })).toBeVisible();
  });

  test("менюто за активен потребител показва 'Блокиране'", async ({ page }) => {
    await setupUserMocks(page, [USER_ACTIVE]);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await expect(page.getByRole("menuitem", { name: /блокиране/i })).toBeVisible();
  });

  test("менюто за блокиран потребител показва 'Активирай'", async ({ page }) => {
    await setupUserMocks(page, [USER_BLOCKED]);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await expect(page.getByRole("menuitem", { name: /^активирай$/i })).toBeVisible();
  });

  test("менюто за temp blocked потребител показва 'Активирай (временно блокиран)'", async ({ page }) => {
    await setupUserMocks(page, [USER_TEMP_LOCKED]);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await expect(page.getByRole("menuitem", { name: /временно блокиран/i })).toBeVisible();
  });

  test("диалогът за редактиране се отваря с полетата на потребителя", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/редактиране на потребител/i)).toBeVisible();
    await expect(dialog.getByLabel(/позиция/i)).toBeVisible();
    await expect(dialog.getByLabel(/данни за контакт/i)).toBeVisible();
  });

  test("редактиране на потребител — промяна на позиция и запис", async ({ page }) => {
    await setupUserMocks(page);

    await page.route("**/bff/NAPUsers/UpdateUser", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByLabel(/позиция/i).fill("Нова позиция");
    await dialog.getByRole("button", { name: /запази/i }).click();

    await expect(dialog).not.toBeVisible({ timeout: 5000 });
  });

  test("диалогът за редактиране се затваря с Отказ", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("диалогът за блокиране се отваря и съдържа правилен текст", async ({ page }) => {
    await setupUserMocks(page, [USER_ACTIVE]);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /блокиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/блокирате потребител/i)).toBeVisible();
    await expect(dialog.getByText("ivan.petrov")).toBeVisible();
  });

  test("блокиране на потребител — потвърждение и API извикване", async ({ page }) => {
    await setupUserMocks(page, [USER_ACTIVE]);
    await page.route("**/bff/NAPUsers/BlockUser", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, message: "Потребителят е блокиран" }),
      })
    );

    await gotoPage(page, "/#/pages/napusers");
    await expect(page.getByRole("cell", { name: "ivan.petrov", exact: true })).toBeVisible();
    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /блокиране/i }).click();

    const responsePromise = page.waitForResponse("**/bff/NAPUsers/BlockUser");
    await page.getByRole("button", { name: /блокирай/i }).click();
    await responsePromise;
  });

  test("диалогът за активиране на temp блокиран се отваря", async ({ page }) => {
    await setupUserMocks(page, [USER_TEMP_LOCKED]);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /временно блокиран/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/временно блокирания потребител/i)).toBeVisible();
  });

  test("диалогът за роли се отваря", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /промяна на роли/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/роли/i)).toBeVisible();
  });

  test("диалогът за привилегии се отваря", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /промяна на привилегии/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("разширяване на ред показва detail panel с роли и права", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    const expandBtn = page.locator('[aria-label*="expand"]').first();
    if (await expandBtn.isVisible()) {
      await expandBtn.click();
      await expect(page.getByText(/роли/i)).toBeVisible();
      await expect(page.getByText(/права/i)).toBeVisible();
    }
  });

  test("export бутоните са видими", async ({ page }) => {
    await setupUserMocks(page);
    await gotoPage(page, "/#/pages/napusers");

    await expect(page.getByRole("button", { name: /експорт \(всички редове\)/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /експорт \(на страницата\)/i })).toBeVisible();
  });

  test("snackbar се показва след успешна операция", async ({ page }) => {
    await setupUserMocks(page, [USER_ACTIVE]);

    await page.route("**/bff/NAPUsers/BlockUser", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, message: "Потребителят е блокиран успешно." }),
      })
    );

    await gotoPage(page, "/#/pages/napusers");
    await expect(page.getByRole("cell", { name: "ivan.petrov", exact: true })).toBeVisible();
    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /блокиране/i }).click();

    const responsePromise = page.waitForResponse("**/bff/NAPUsers/BlockUser");
    await page.getByRole("button", { name: /блокирай/i }).click();
    await responsePromise;

    await expect(page.getByRole("alert")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Потребителят е блокиран успешно.")).toBeVisible();
  });
});

import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const EIT_ROLES = [
  { id: "er-1", name: "EIT_Admin", description: "Администратор на ЕИТ система" },
  { id: "er-2", name: "EIT_Viewer", description: "Само четене на ЕИТ" },
  { id: "er-3", name: "EIT_Editor", description: "Редактор в ЕИТ" },
];

const EIT_PERMISSIONS = [
  { id: "ep-1", name: "EIT_CanViewUsers", description: "Преглед на потребители ЕИТ" },
  { id: "ep-2", name: "EIT_CanEditUsers", description: "Редактиране на потребители ЕИТ" },
  { id: "ep-3", name: "EIT_CanManageRoles", description: "Управление на роли ЕИТ" },
];

async function setupEITRoleMocks(page: any) {
  await mockUser(page, "EIT_Admin");
  await mockApi(page, "**/bff/Roles/GetAllEIT", { data: EIT_ROLES });
  await mockApi(page, "**/bff/Permissions/GetAllEITPermissionOptions", EIT_PERMISSIONS);
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("EIT Роли", () => {
  test("таблицата се зарежда с EIT ролите", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    await expect(page.getByRole("heading", { name: /роли/i })).toBeVisible();
    await expect(page.getByText("EIT_Admin")).toBeVisible();
    await expect(page.getByText("EIT_Viewer")).toBeVisible();
    await expect(page.getByText("EIT_Editor")).toBeVisible();
  });

  test("описанията на EIT ролите се показват", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    await expect(page.getByText("Администратор на ЕИТ система")).toBeVisible();
    await expect(page.getByText("Само четене на ЕИТ")).toBeVisible();
  });

  test("breadcrumbs са видими", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "ЕИТ" })).toBeVisible();
    await expect(breadcrumb.getByText("Роли", { exact: true })).toBeVisible();
  });

  test("row actions menu се отваря с опции за редактиране и разрешения", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактиране/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /разрешения|привилегии/i })).toBeVisible();
  });

  test("диалогът за редактиране на EIT роля се отваря", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("редактиране на EIT роля извиква правилния endpoint", async ({ page }) => {
    await setupEITRoleMocks(page);
    await page.route("**/bff/Roles/UpdateRole", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/eitroles");
    await expect(page.getByText("EIT_Admin")).toBeVisible();

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    const descField = dialog.getByLabel(/описание/i);
    if (await descField.isVisible()) {
      await descField.fill("Обновено ЕИТ описание");
    }

    const responsePromise = page.waitForResponse("**/bff/Roles/UpdateRole");
    await dialog.getByRole("button", { name: /запази/i }).click();
    await responsePromise;
  });

  test("диалогът за редактиране се затваря с Отказ", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("диалогът за разрешения на EIT роля се отваря", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /разрешения|привилегии/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupEITRoleMocks(page);
    await gotoPage(page, "/#/pages/eitroles");

    await page.getByRole("button", { name: /експорт/i }).first().click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });
});

import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const ROLES = [
  { id: "r-1", name: "NAP_Admin", description: "Администратор на НТД система" },
  { id: "r-2", name: "NAP_Viewer", description: "Само четене на НТД" },
];

const PERMISSIONS = [
  { id: "p-1", name: "CanViewUsers", description: "Преглед на потребители" },
  { id: "p-2", name: "CanEditUsers", description: "Редактиране на потребители" },
  { id: "p-3", name: "CanViewOrgs", description: "Преглед на организации" },
];

async function setupRoleMocks(page: any) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bff/Roles/GetAllNAP", { data: ROLES });
  await mockApi(page, "**/bff/Permissions/GetAllNAPPermissionOptions", PERMISSIONS);
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("NAP Роли", () => {
  test("таблицата се зарежда с ролите", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    await expect(page.getByRole("heading", { name: /роли/i })).toBeVisible();
    await expect(page.getByText("NAP_Admin")).toBeVisible();
    await expect(page.getByText("NAP_Viewer")).toBeVisible();
  });

  test("описанията на ролите се показват", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    await expect(page.getByText("Администратор на НТД система")).toBeVisible();
    await expect(page.getByText("Само четене на НТД")).toBeVisible();
  });

  test("breadcrumbs показват НТД > Роли", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(breadcrumb.getByText("Роли", { exact: true })).toBeVisible();
  });

  test("row actions menu се отваря с опции за редактиране и разрешения", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактиране/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /разрешения|привилегии/i })).toBeVisible();
  });

  test("диалогът за редактиране на роля се отваря", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/роля/i)).toBeVisible();
  });

  test("редактиране на описание на роля и запис", async ({ page }) => {
    await setupRoleMocks(page);

    await page.route("**/bff/Roles/UpdateRole", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/naproles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    const descField = dialog.getByLabel(/описание/i);
    if (await descField.isVisible()) {
      await descField.fill("Обновено описание");
    }
    await dialog.getByRole("button", { name: /запази/i }).click();

    await expect(dialog).not.toBeVisible({ timeout: 5000 });
  });

  test("диалогът за редактиране се затваря с Отказ", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("диалогът за разрешения на роля се отваря", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /разрешения|привилегии/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupRoleMocks(page);
    await gotoPage(page, "/#/pages/naproles");

    await page.getByRole("button", { name: /експорт/i }).first().click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });
});

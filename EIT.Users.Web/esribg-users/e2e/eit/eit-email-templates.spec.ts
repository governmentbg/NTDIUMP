import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const TEMPLATES = [
  {
    id: "et-1",
    code: "EIT_WELCOME",
    name: "Добре дошли в ЕИТ",
    subject: "Добре дошли в ЕИТ системата",
    body: "<p>Здравейте, добре дошли в ЕИТ!</p>",
  },
  {
    id: "et-2",
    code: "EIT_PASSWORD_RESET",
    name: "Смяна на парола ЕИТ",
    subject: "Заявка за смяна на парола",
    body: "<p>Получихме заявка за смяна на парола в ЕИТ.</p>",
  },
];

async function setupEITEmailTemplateMocks(page: any, templates = TEMPLATES) {
  await mockUser(page, "EIT_Admin");
  await mockApi(page, "**/bff/Emails/GetAllEITEmailTemplates", { data: templates });
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("EIT Имейл шаблони", () => {
  test("таблицата се зарежда с ЕИТ шаблоните", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await expect(page.getByRole("heading", { name: /имейл шаблони/i })).toBeVisible();
    await expect(page.getByText("EIT_WELCOME")).toBeVisible();
    await expect(page.getByText("EIT_PASSWORD_RESET")).toBeVisible();
  });

  test("имената на шаблоните се показват", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await expect(page.getByText("Добре дошли в ЕИТ").first()).toBeVisible();
    await expect(page.getByText("Смяна на парола ЕИТ").first()).toBeVisible();
  });

  test("breadcrumbs показват ЕИТ > Имейл шаблони", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "ЕИТ" })).toBeVisible();
    await expect(breadcrumb.getByText(/имейл шаблони/i)).toBeVisible();
  });

  test("бутонът 'Нов шаблон' е видим", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await expect(page.getByRole("button", { name: /нов шаблон/i })).toBeVisible();
  });

  test("бутонът 'Нов шаблон' отваря диалог с полета", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await page.getByRole("button", { name: /нов шаблон/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/код/i)).toBeVisible();
    await expect(dialog.getByLabel(/^Име$/i)).toBeVisible();
    await expect(dialog.getByLabel(/тема/i)).toBeVisible();
  });

  test("диалогът се затваря с Отказ", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await page.getByRole("button", { name: /нов шаблон/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("row actions показва Редактирай и Изтрий", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактирай/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /изтрий/i })).toBeVisible();
  });

  test("диалогът за редактиране на ЕИТ шаблон се отваря", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактирай/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/^Име$/i)).toBeVisible();
  });

  test("запазване на ЕИТ шаблон извиква правилния endpoint", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await page.route("**/bff/Emails/UpdateEmailTemplate", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/eitemailtemplates");
    await expect(page.getByText("EIT_WELCOME")).toBeVisible();

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактирай/i }).click();

    const dialog = page.getByRole("dialog");
    const nameField = dialog.getByLabel(/^Име$/i);
    await nameField.fill("Обновено ЕИТ добре дошли");

    const responsePromise = page.waitForResponse("**/bff/Emails/UpdateEmailTemplate");
    await dialog.getByRole("button", { name: /запази/i }).click();
    await responsePromise;
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupEITEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });

  test("NAP_Admin няма достъп до EIT шаблони", async ({ page }) => {
    await mockUser(page, "NAP_Admin");
    await gotoPage(page, "/#/pages/eitemailtemplates");

    await expect(page.getByText("Нямате достъп")).toBeVisible({ timeout: 10000 });
  });
});

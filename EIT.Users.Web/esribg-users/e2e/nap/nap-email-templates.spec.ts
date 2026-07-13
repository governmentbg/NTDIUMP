import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const TEMPLATES = [
  {
    id: "t-1",
    code: "WELCOME",
    name: "Добре дошли",
    subject: "Добре дошли в системата",
    body: "<p>Здравейте, добре дошли!</p>",
  },
  {
    id: "t-2",
    code: "PASSWORD_RESET",
    name: "Смяна на парола",
    subject: "Заявка за смяна на парола",
    body: "<p>Получихме заявка за смяна на парола.</p>",
  },
  {
    id: "t-3",
    code: "ACCOUNT_LOCKED",
    name: "Блокиран акаунт",
    subject: "Акаунтът е блокиран",
    body: "<p>Вашият акаунт беше блокиран.</p>",
  },
];

async function setupEmailTemplateMocks(page: any, templates = TEMPLATES) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bff/Emails/GetAllNAPEmailTemplates", { data: templates });
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("NAP Имейл шаблони", () => {
  test("таблицата се зарежда с шаблоните", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await expect(page.getByRole("heading", { name: /имейл шаблони/i })).toBeVisible();
    await expect(page.getByText("WELCOME")).toBeVisible();
    await expect(page.getByText("PASSWORD_RESET")).toBeVisible();
    await expect(page.getByText("ACCOUNT_LOCKED")).toBeVisible();
  });

  test("имената на шаблоните се показват", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await expect(page.getByText("Добре дошли").first()).toBeVisible();
    await expect(page.getByText("Смяна на парола").first()).toBeVisible();
  });

  test("breadcrumbs показват НТД > Имейл шаблони", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(breadcrumb.getByText(/имейл шаблони/i)).toBeVisible();
  });

  test("бутонът 'Нов шаблон' е видим", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await expect(page.getByRole("button", { name: /нов шаблон/i })).toBeVisible();
  });

  test("бутонът 'Нов шаблон' отваря диалог", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await page.getByRole("button", { name: /нов шаблон/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("диалогът за нов шаблон съдържа полета Код, Име, Тема", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await page.getByRole("button", { name: /нов шаблон/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel(/код/i)).toBeVisible();
    await expect(dialog.getByLabel(/^Име$/i)).toBeVisible();
    await expect(dialog.getByLabel(/тема/i)).toBeVisible();
  });

  test("диалогът за нов шаблон се затваря с Отказ", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await page.getByRole("button", { name: /нов шаблон/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("row actions показва Редактирай и Изтрий", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();

    await expect(page.getByRole("menuitem", { name: /редактирай/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /изтрий/i })).toBeVisible();
  });

  test("диалогът за редактиране на шаблон се отваря с данните", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактирай/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/^Име$/i)).toBeVisible();
  });

  test("запазване на шаблон извиква правилния endpoint", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await page.route("**/bff/Emails/UpdateEmailTemplate", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) })
    );

    await gotoPage(page, "/#/pages/napemailtemplates");
    await expect(page.getByText("WELCOME")).toBeVisible();

    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактирай/i }).click();

    const dialog = page.getByRole("dialog");
    const nameField = dialog.getByLabel(/^Име$/i);
    await nameField.fill("Обновено добре дошли");

    const responsePromise = page.waitForResponse("**/bff/Emails/UpdateEmailTemplate");
    await dialog.getByRole("button", { name: /запази/i }).click();
    await responsePromise;
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupEmailTemplateMocks(page);
    await gotoPage(page, "/#/pages/napemailtemplates");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });
});

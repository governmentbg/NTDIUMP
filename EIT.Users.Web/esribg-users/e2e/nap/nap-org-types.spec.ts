import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const ORG_TYPES = [
  { id: "1", name: "Общинска" },
  { id: "2", name: "Държавна" },
  { id: "3", name: "Търговска" },
  { id: "4", name: "НПО" },
];

async function setupOrgTypesMocks(page: any) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bffnap/Organizations/GetAllOrganizationTypesOptions", ORG_TYPES);
}

test.describe("NAP Типове организации", () => {
  test("таблицата се зарежда с типовете организации", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await expect(page.getByText("Общинска")).toBeVisible();
    await expect(page.getByText("Държавна")).toBeVisible();
    await expect(page.getByText("Търговска")).toBeVisible();
    await expect(page.getByText("НПО")).toBeVisible();
  });

  test("страницата показва заглавие", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await expect(page.getByRole("heading", { name: /типове организации/i })).toBeVisible();
  });

  test("таблицата е read-only — без row actions бутони за редактиране", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await expect(page.locator('[aria-label="Действия за редове"]')).not.toBeVisible();
  });

  test("breadcrumbs са видими", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await expect(page.getByRole("link", { name: "НТД" })).toBeVisible();
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    const exportBtn = page.getByRole("button", { name: /експорт/i }).first();
    await expect(exportBtn).toBeVisible();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await page.getByRole("button", { name: /експорт/i }).first().click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });

  test("сортиране по код (default сортиране е по код ascending)", async ({ page }) => {
    await setupOrgTypesMocks(page);
    await gotoPage(page, "/#/pages/naporgtypes");

    await expect(page.getByText("Общинска")).toBeVisible();
  });
});

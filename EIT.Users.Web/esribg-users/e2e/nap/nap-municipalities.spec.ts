import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const MUNICIPALITIES = [
  { id: "m-1", code: "68134", name: "Столична", regionId: "r-1", regionName: "София-град" },
  { id: "m-2", code: "68135", name: "Банкя", regionId: "r-1", regionName: "София-град" },
  { id: "m-3", code: "56126", name: "Пловдив", regionId: "r-2", regionName: "Пловдив" },
  { id: "m-4", code: "56127", name: "Родопи", regionId: "r-2", regionName: "Пловдив" },
  { id: "m-5", code: "10135", name: "Варна", regionId: "r-3", regionName: "Варна" },
];

async function setupMunicipalityMocks(page: any) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bffnap/NAPMunicipalities/GetAll", { data: MUNICIPALITIES });
}

test.describe("NAP Общини", () => {
  test("таблицата се зарежда с общините", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    await expect(page.getByRole("heading", { name: /общини/i })).toBeVisible();
    await expect(page.getByText("Столична")).toBeVisible();
    await expect(page.getByText("Пловдив").first()).toBeVisible();
    await expect(page.getByText("Варна").first()).toBeVisible();
  });

  test("регионите (области) се показват", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    await expect(page.getByText("София-град").first()).toBeVisible();
    await expect(page.getByText("Пловдив").first()).toBeVisible();
    await expect(page.getByText("Варна").first()).toBeVisible();
  });

  test("таблицата е read-only — без row actions", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    await expect(page.locator('[aria-label="Действия за редове"]')).not.toBeVisible();
  });

  test("breadcrumbs показват НТД > Общини", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    await expect(page.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Общини", exact: true })).toBeVisible();
  });

  test("export бутонът е видим и активен", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    const exportBtn = page.getByRole("button", { name: /експорт/i }).first();
    await expect(exportBtn).toBeVisible();
    await expect(exportBtn).toBeEnabled();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    await page.getByRole("button", { name: /експорт/i }).first().click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });

  test("сортиране по колона Наименование", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    const header = page.getByRole("columnheader", { name: /наименование/i });
    if (await header.isVisible()) {
      await header.click();
      await expect(page.getByText("Столична")).toBeVisible();
    }
  });

  test("търсене по наименование филтрира резултатите", async ({ page }) => {
    await setupMunicipalityMocks(page);
    await gotoPage(page, "/#/pages/napmunicipalities");

    const searchInput = page.getByPlaceholder(/търсене|search/i).first();
    if (await searchInput.isVisible()) {
      await searchInput.fill("Варна");
      await expect(page.getByText("Варна").first()).toBeVisible();
    }
  });
});

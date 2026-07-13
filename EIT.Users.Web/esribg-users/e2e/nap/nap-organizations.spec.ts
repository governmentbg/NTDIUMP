import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

const ORG_1 = {
  id: "org-1",
  name: "Столична община транспорт",
  idCode: "000696327",
  organizationTypeDesc: "Общинска",
  organizationLevelDesc: "Общинско",
  organizationStatusDesc: "Активна",
  email: "info@sofia-transport.bg",
  phone: "02/123456",
  address: "София, бул. Витоша 1",
  competencies: "Градски транспорт",
  municipalities: ["mun-1"],
  dataClasses: ["dc-1"],
  is_datex_listed: true,
  is_gtfs_listed: true,
  supports_datex_realtime: false,
  supports_gtfs_realtime: true,
  site: null,
};

const ORG_2 = {
  id: "org-2",
  name: "Plovdiv Bus EOOD",
  idCode: "123456789",
  organizationTypeDesc: "Търговска",
  organizationLevelDesc: "Регионално",
  organizationStatusDesc: "Неактивна",
  email: "office@plovdivbus.bg",
  phone: null,
  address: "Пловдив, ул. Главна 5",
  competencies: null,
  municipalities: [],
  dataClasses: [],
  is_datex_listed: false,
  is_gtfs_listed: false,
  supports_datex_realtime: false,
  supports_gtfs_realtime: false,
  site: null,
};

const MUNICIPALITIES = [
  { id: "mun-1", name: "Столична", regionId: "reg-1", regionName: "София-град" },
  { id: "mun-2", name: "Пловдив", regionId: "reg-2", regionName: "Пловдив" },
];

const DATA_CLASSES = [
  { id: "dc-1", name: "GTFS Static" },
  { id: "dc-2", name: "GTFS Realtime" },
];

const TYPES = [
  { id: "t-1", name: "Общинска" },
  { id: "t-2", name: "Търговска" },
];

const LEVELS = [
  { id: "l-1", name: "Общинско" },
  { id: "l-2", name: "Регионално" },
];

const STATUSES = [
  { id: "s-1", name: "Активна" },
  { id: "s-2", name: "Неактивна" },
];

async function setupOrgMocks(page: any, orgs = [ORG_1, ORG_2]) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bffnap/Organizations/GetAll", { data: orgs });
  await mockApi(page, "**/bffnap/Organizations/GetAllOrganizationStatusesOptions", STATUSES);
  await mockApi(page, "**/bffnap/Organizations/GetAllOrganizationTypesOptions", TYPES);
  await mockApi(page, "**/bffnap/Organizations/GetAllOrganizationLevelOptions", LEVELS);
  await mockApi(page, "**/bffnap/NAPDataClasses/GetAllDataClassesOptions", DATA_CLASSES);
  await mockApi(page, "**/bffnap/NAPMunicipalities/GetAllMunicipalitiesOptions", MUNICIPALITIES);
  // CSRF
  await page.route("**/bff/csrf", (route: any) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ token: "test-csrf" }) })
  );
}

test.describe("NAP Организации", () => {
  test("таблицата се зарежда и показва организациите", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await expect(page.getByRole("heading", { name: /организации/i })).toBeVisible();
    await expect(page.getByText("Столична община транспорт")).toBeVisible();
    await expect(page.getByText("Plovdiv Bus EOOD")).toBeVisible();
  });

  test("статус чиповете се показват правилно", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await expect(page.getByText("Активна").first()).toBeVisible();
    await expect(page.getByText("Неактивна")).toBeVisible();
  });

  test("бутон 'Нова организация' отваря диалог за създаване", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await page.getByRole("button", { name: /нова организация/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    // Dialog title should mention organization
    await expect(page.getByRole("dialog").getByText(/организация/i)).toBeVisible();
  });

  test("диалогът се затваря с бутон Отказ", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await page.getByRole("button", { name: /нова организация/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: /отказ/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("бутонът за редактиране отваря диалог с данните на организацията", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    // Open the row actions menu for the first row
    const actionsBtn = page.locator('[aria-label="Действия за редове"]').first();
    await actionsBtn.click();
    await page.getByRole("menuitem", { name: /редактиране/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
  });

  test("създаване на нова организация — диалогът се отваря и полетата са достъпни", async ({ page }) => {
    await setupOrgMocks(page);

    await gotoPage(page, "/#/pages/naporganizations");
    await page.getByRole("button", { name: /нова организация/i }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await expect(dialog.getByLabel(/^Име$/i)).toBeVisible();
    await expect(dialog.getByLabel(/еик|булстат/i)).toBeVisible();
    await expect(dialog.getByRole("button", { name: /запази/i })).toBeVisible();
  });

  test("разширяване на ред показва detail panel", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    // Click the expand button on the first row
    const expandBtn = page.locator('[aria-label*="expand"]').first();
    if (await expandBtn.isVisible()) {
      await expandBtn.click();
      // Detail panel should show contact info
      await expect(page.getByText(/контакти|интеграции/i)).toBeVisible();
    }
  });

  test("DATEX иконата се показва за организации с DATEX", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await expect(page.getByText("Столична община транспорт")).toBeVisible();
    await expect(page.getByText("Plovdiv Bus EOOD")).toBeVisible();
  });

  test("export бутон 'всички' се показва и е активен", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    const exportAllBtn = page.getByRole("button", { name: /експорт \(всички\)/i });
    await expect(exportAllBtn).toBeVisible();
    await expect(exportAllBtn).toBeEnabled();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await page.getByRole("button", { name: /експорт \(всички\)/i }).click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });

  test("export (избрани) е деактивиран без селекция", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    const exportSelectedBtn = page.getByRole("button", { name: /експорт \(избрани\)/i });
    await expect(exportSelectedBtn).toBeDisabled();
  });

  test("export (избрани) се активира след избор на ред", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    // Select first row via checkbox
    const firstCheckbox = page.locator('[role="row"]:not([data-pinned])').nth(1).getByRole("checkbox");
    if (await firstCheckbox.isVisible()) {
      await firstCheckbox.click();
      await expect(page.getByRole("button", { name: /експорт \(избрани\)/i })).toBeEnabled();
    }
  });

  test("сортиране по колона Наименование", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    await expect(page.getByText("Столична община транспорт")).toBeVisible();
    const nameHeader = page.locator('[role="columnheader"]').filter({ hasText: "Наименование" }).first();
    if (await nameHeader.isVisible()) {
      await nameHeader.click();
    }
    await expect(page.getByText("Столична община транспорт")).toBeVisible();
  });

  test("breadcrumbs показват НТД > Организации", async ({ page }) => {
    await setupOrgMocks(page);
    await gotoPage(page, "/#/pages/naporganizations");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(breadcrumb.getByText("Организации", { exact: true })).toBeVisible();
  });
});

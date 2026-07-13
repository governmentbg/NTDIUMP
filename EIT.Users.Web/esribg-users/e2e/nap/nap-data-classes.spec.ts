import { test, expect } from "@playwright/test";
import { mockUser, mockApi, gotoPage } from "../fixtures/auth.fixture";

// accessorKey mapping: id=>"Код", description=>"Име", summary=>"Описание"
const DATA_CLASSES = [
  { id: "GTFS_STATIC", description: "GTFS Static", summary: "Статични GTFS данни" },
  { id: "GTFS_REALTIME", description: "GTFS Realtime", summary: "Реалновременни GTFS данни" },
  { id: "DATEX_II", description: "DATEX II", summary: "DATEX II данни за трафик" },
  { id: "NETEX", description: "NeTEx", summary: "NeTEx формат" },
];

async function setupDataClassMocks(page: any) {
  await mockUser(page, "NAP_Admin");
  await mockApi(page, "**/bffnap/NAPDataClasses/GetAll", { data: DATA_CLASSES });
}

test.describe("NAP Класове данни", () => {
  test("таблицата се зарежда с класовете данни", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await expect(page.getByRole("heading", { name: "Класове данни", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "GTFS Static", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "GTFS Realtime", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "DATEX II", exact: true })).toBeVisible();
  });

  test("описанията на класовете данни се показват", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await expect(page.getByText("Статични GTFS данни")).toBeVisible();
    await expect(page.getByText("Реалновременни GTFS данни")).toBeVisible();
  });

  test("кодовете (id) се показват в таблицата", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await expect(page.getByRole("cell", { name: "GTFS_STATIC", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "NETEX", exact: true })).toBeVisible();
  });

  test("breadcrumbs показват НТД > Класове данни", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    const breadcrumb = page.getByRole("navigation", { name: /breadcrumb/i });
    await expect(breadcrumb.getByRole("link", { name: "НТД" })).toBeVisible();
    await expect(breadcrumb.getByText(/класове данни/i)).toBeVisible();
  });

  test("таблицата е read-only — без row actions", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await expect(page.locator('[aria-label="Действия за редове"]')).not.toBeVisible();
  });

  test("export бутонът е видим", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await expect(page.getByRole("button", { name: /експорт/i }).first()).toBeVisible();
  });

  test("export dropdown показва PDF и Excel опции", async ({ page }) => {
    await setupDataClassMocks(page);
    await gotoPage(page, "/#/pages/napdataclasses");

    await page.getByRole("button", { name: /експорт/i }).first().click();
    await expect(page.getByRole("menuitem", { name: /pdf/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /excel/i })).toBeVisible();
  });
});

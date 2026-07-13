import { test, expect } from "@playwright/test";
import { URL } from "../utils/constants";
import { user12 } from "../utils/constants";
import { drawOnCanvas, assertDateFromRequest } from "../utils/common";
import { REGISTER_OF_DEPLOYED_AND_UPGRADED_ESM } from "../utils/common";


test.describe("PublicRegisterOfDeployedAndUpgradedECM", () => {
  test.beforeEach(async ({ page }) => {
  await new Promise(res => setTimeout(res, 2000));
  await URL(page);
  await REGISTER_OF_DEPLOYED_AND_UPGRADED_ESM(page);
  });



test('TC-01: RegisterESM_AT_Search by submited', async ({ page }) => {  //Регистър нa разположените и подобрени ЕСМ - търсене по подател
await page.getByRole('combobox', { name: 'Подател' }).click();
await page.getByRole('button', { name: 'Open', exact: true }).click();
await page.getByRole('combobox', { name: 'Подател' }).fill('нетуоркс -');
await page.getByRole('option', { name: 'НЕТУОРКС - БЪЛГАРИЯ ЕООД' }).click({delay: 1000});
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.waitForTimeout(2000);
await expect(page.getByRole('rowgroup')).toContainText('НЕТУОРКС - БЪЛГАРИЯ ЕООД');
}); 



test('TC-02:RegisterESM_AT_Search by date', async ({ page }) => {  //Регистър нa разположените и подобрени ЕСМ - търсене по "Дата от"
    await page
      .locator("div")
      .filter({ hasText: /^Дата от$/ })
      .getByLabel("Choose date")
      .click();

    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("декември 2025")
    ) {
      await page.getByRole("button", { name: "Previous month" }).click();
    }

    await page
      .getByRole("gridcell", { name: "1", exact: true })
      .first()
      .click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/AdminService53/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/AdminService53/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toEqual(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.applicationtimeFrom).toEqual(1764540000000);
  });




  test("TC-03: Register_AT_Search by dataTo", async ({ page }) => {
    await page
      .locator("div")
      .filter({ hasText: /^до$/ })
      .getByLabel("Choose date")
      .click();

    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("декември 2025")
    ) {
      await page.getByRole("button", { name: "Previous month" }).click();
    }

    await page
      .getByRole("gridcell", { name: "1", exact: true })
      .first()
      .click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/AdminService53/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/AdminService53/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.applicationtimeTo).toEqual(1764540000000);
  });



test('TC-04: RegisterESM_AT_visible buttons', async ({ page }) => {  //Регистър нa разположените и подобрени ЕСМ - търсене по подател
await page.getByRole('cell', { name: 'кабелно трасе' }).first().click();
await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Преглед в панел детайли 08.04.2026 09:18:36' }).locator('#table-row-btn-0')).toBeVisible();
await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Преглед в панел детайли 08.04.2026 09:18:36' }).getByTestId('row-button-markFeatures')).toBeVisible();
await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Преглед в панел детайли 08.04.2026 09:18:36' }).getByTestId('row-button-replacePreviewFeatures')).toBeVisible();
await expect(page.getByRole('button', { name: 'Затвори' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Маркирай всички на карта' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Зареди от картата' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Опресни' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Експорт CSV' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Експорт на данни в Ексел' })).toBeVisible();
}); 
});

import { test, expect } from '@playwright/test';
import { LOGIN} from '../utils/constants';
import { parse } from 'path';
import { REGISTER_OF_INVESTMENT_INTENTIONS } from '../utils/common';


test.describe('RegisterOfInvestments', () => {
test.beforeEach(async ({ page }) => {
await LOGIN(page);
await REGISTER_OF_INVESTMENT_INTENTIONS(page);
});



 test("TC-01: Register_AT_SearchByDataFrom", async ({ page }) => {
  await page.waitForTimeout(1000);
  await page.locator('div').filter({ hasText: /^Дата за начало на проект \(от\)$/ }).getByLabel('Choose date').click();
    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("ноември 2025")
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
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/InvestmentProjects/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/InvestmentProjects/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toEqual(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.projectstartdateFrom).toEqual(1761948000000);
  });




  test("TC-02: Register_AT_SearchByDataTo", async ({ page }) => {
  await page.getByRole('button', { name: 'Choose date' }).nth(1).click();

    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("ноември 2025")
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
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/InvestmentProjects/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/InvestmentProjects/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toEqual(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.projectstartdateTo).toEqual(1761948000000);
  });
});
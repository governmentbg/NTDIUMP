import { expect } from "@playwright/test";

//BroadbandAccess register of investments
export const BROADBAND_ACCESS = async (page) => {
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page.getByText('Регистър на инвестиционни намерения').click();
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page.locator('#demo-positioned-menu8').getByText('Регистър на инвестиционни намерения').click();
}

export  const BROADBAND_ACCESS_DATE = async (page) => {
  while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("април 2026")
    ) {
      await page.getByRole("button", { name: "Previous month" }).click();
    }
    await page.getByRole("gridcell", { name: "1", exact: true }).first().click();
    await page.waitForTimeout(2000);
}


export const ACCESS_DATE_CHEKING = async(page) => {
const [request, response] = await Promise.all([
page.waitForRequest(req =>
req.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count') && req.method() === 'POST'),
page.waitForResponse(res =>
res.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count') &&res.status() === 200),
page.getByRole('button', { name: 'Филтриране',exact: true}).click()]);
return { request, response };
};


export const MM_SEARCH = async(page) => {
await page.getByTestId('autocomplete-mobilenetworkareaid').fill('софи');
await page.getByRole('option', { name: 'с. Брестака Мирково София' }).click();
const [request, response] = await Promise.all([
page.waitForRequest(req =>
request.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count') && req.method() === 'POST'),
page.waitForResponse(res =>
response.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count') &&res.status() === 200),
page.getByRole('button', { name: 'Филтриране',exact: true}).click()]);
return { request, response };
};
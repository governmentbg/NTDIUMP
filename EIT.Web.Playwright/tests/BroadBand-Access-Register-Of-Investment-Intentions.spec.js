import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';
import { BROADBAND_ACCESS, BROADBAND_ACCESS_DATE, ACCESS_DATE_CHEKING, MM_SEARCH } from "../page.js/BroadBand-Access-Register-Of-Investment-Intentions";

test.describe('BroadbandAccess', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
await BROADBAND_ACCESS (page);
});

 
test('TC-01: Search By Organization', async ({ page }) => {  //Широколентов достъп - Регистър на инвестиционните намерения - Търсене по организация
await page.waitForLoadState();
await page.getByRole('combobox', { name: 'Организация' }).click({delay: 1000});
await page.getByRole('combobox', { name: 'Организация' }).fill('Министерство на транспорта, информационнит');
await page.getByRole('option', { name: 'Министерство на транспорта, информационнит' }).click({delay: 1000});
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.locator('.tr-app > div:nth-child(6)').first()).toBeVisible();
});


test('TC-02: Search By Date from', async ({ page }) => { 
await page.locator("div").filter({ hasText: /^Дата за начало на проект \(от\)$/}).getByLabel("Choose date").click();
await BROADBAND_ACCESS_DATE (page);
const { request, response } =
await ACCESS_DATE_CHEKING(page);
const requestData = JSON.parse(request.postData());
const responseData = await response.json();
expect(responseData).toBeGreaterThan(0);
expect(requestData.projectstartdateFrom).toEqual(1774990800000);
});


test('TC-03: Search By Date to', async ({ page }) => {  
await page.getByRole('button', { name: 'Choose date' }).nth(1).click();
await BROADBAND_ACCESS_DATE (page);    
const { request, response } =
await ACCESS_DATE_CHEKING(page);
const requestData = JSON.parse(request.postData());
const responseData = await response.json();
expect(responseData).toBeGreaterThan(0);
expect(requestData.projectstartdateTo).toEqual(1774990800000);
});



test('TC-04: Search By Date to end of the project from', async ({ page }) => { 
await page.locator('div').filter({ hasText: /^Дата за край на проект \(от\)$/ }).getByLabel('Choose date').click();
await BROADBAND_ACCESS_DATE (page);
const { request, response } =
await ACCESS_DATE_CHEKING(page);
const requestData = JSON.parse(request.postData());
const responseData = await response.json();
expect(responseData).toBeGreaterThan(0);
expect(requestData.projectenddateFrom).toEqual(1774990800000);
});

  

test('TC-05: Search By Date to end of the project to', async ({ page }) => { 
await page.getByRole('button', { name: 'Choose date' }).nth(3).click();  
await BROADBAND_ACCESS_DATE (page);
const { request, response } =
await ACCESS_DATE_CHEKING(page);
const requestData = JSON.parse(request.postData());
const responseData = await response.json();
expect(responseData).toBeGreaterThan(0);
expect(requestData.projectenddateTo).toEqual(1774990800000);
});



  test('TC-06: Search By MM', async ({ page }) => { 
  await MM_SEARCH (page);
  // await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
  // const request = await requestPromise;
  const requestData = request.postDataJSON();
  expect(requestData.mobilenetworkareaid).toBe('06421');
  const response = await responsePromise;
  const responseData = await response.json();
  expect(responseData).toBeGreaterThan(0);
});
 



  test('TC-07: Search By FM', async ({ page }) => { 
  await page.getByTestId('autocomplete-fixednetworkareaid').fill('аксаково');
  await page.getByRole('option', { name: 'гр. Аксаково Аксаково Варна' }).click();
  await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
  let requestData, responseData
    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count')) {
        requestData = request.postDataJSON();
      }
    });
    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.IDP.EIT.BFF.API/bff/InvestmentProjects/Count')) {
        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();
    expect(requestData.fixednetworkareaid).toEqual("00182");
  });



    test('TC-08: Change of status', async ({ page }) => {  
    await page.getByRole('button', { name: 'Профил' }).click();
    await page.getByText('Инвестиционни намерения').click();
    await page.getByRole('cell', { name: '36s' }).click();
    await page.getByRole('row', { name: /36s/ }).locator('#table-row-btn-3').click();
    const statusButton = page.getByRole('button', { name: /Активен запис|Неактивен запис/ });
    await expect(statusButton).toBeVisible();
    const currentText = await statusButton.textContent();
    const [response] = await Promise.all([
    page.waitForResponse((r) =>
        r.url().includes('/InvestmentProjectsChangeStatus') &&
        r.request().method() === 'POST' &&
        r.status() === 200
    ),
    statusButton.click()
  ]);
    const requestData = response.request().postDataJSON();
    const flag = requestData.deletionFlag;
    console.log('Current UI status:', currentText);
    console.log('Sent deletionFlag:', flag);
    expect([1, 2]).toContain(flag);
});
});



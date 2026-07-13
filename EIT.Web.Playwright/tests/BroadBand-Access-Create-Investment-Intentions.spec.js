import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';
import { DATE_TO_INVESTMENT, DATE_FROM_INVESTMENT, CREATE_NEW_INVESTMENT, IVNESTMENT_NAME, SUBMIT } from "../page.js/BroadBand-Access-Create-Investment-Intentions";




test.describe('BroadbandAccess', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
await CREATE_NEW_INVESTMENT (page);
await IVNESTMENT_NAME(page);
await DATE_FROM_INVESTMENT (page);
await DATE_TO_INVESTMENT (page);
});



test("TC-01: Create new investment intention", async ({ page }) => {
await SUBMIT(page);
});



test("TC-02: Create new investment intention FM", async ({ page }) => {
await page.getByTestId('button-add-fixed').click();
await page.getByTestId('autocomplete-textInput').fill('варна');
await page.getByRole('option', { name: 'гр. Провадия Провадия Варна' }).click();
await page.locator('#mui-component-select-technologycode').click();
await page.getByRole('option', { name: 'FWA в лицензирана честотна лента' }).click();
await page.getByLabel('', { exact: true }).click();
await page.getByRole('option', { name: 'Изградена оптична инфраструктура до адрес', exact: true }).click();
await page.getByTestId('textInput-projectedcoveredcellscount').fill('1');
await page.getByTestId('textInput-projectedaddressescount').fill('2');
await SUBMIT(page);
});




test("TC-03: Create new investment intention MM ", async ({ page }) => {
await page.getByTestId('button-add-mobile').click();
await page.getByTestId('autocomplete-textInput').fill('София');
await page.getByRole('option', { name: 'с. Горно село Драгоман София' }).click();
await page.locator('#mui-component-select-technologycode').click();
await page.getByRole('option', { name: '4G покритие' }).click();
await page.getByLabel('', { exact: true }).click();
await page.getByRole('option', { name: 'Изградена оптична инфраструктура до базова станция', exact: true }).click();
await page.getByTestId('textInput-projectedcoveredcellscount').fill('3');
await SUBMIT(page);
});
});
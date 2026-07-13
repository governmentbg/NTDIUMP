import { test, expect } from "@playwright/test";
import { LOGIN } from "../utils/constants";
import { DATE_TO_APRIL, DATE_DECEMBER, DRAW_ON_CANVAS, PLANED_DATE_FROM_CHEKING, RANDOM_ACTIVITY_NAME, RETANGLE_BUTTON, PLANED_DATE_TO_CHEKING, POLY, PLANED_DATE_NEW_ACTIVITY} from "../page.js/Activity-register";
import { OPEN_ACTIVITY_REGISTER } from "../page.js/Activity-register";



test.describe('ActivityRegister', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
await OPEN_ACTIVITY_REGISTER (page);
});



test("TC-01: Search activity by organization", async ({ page }) => {
await page.getByTestId('autocomplete-networkoperatorid').fill('Цетин България');
await page.waitForTimeout(2000);
await page.getByRole("option", { name: "Цетин България" }).click();
await page.getByRole("button", { name: "Филтриране", exact: true }).click();
await page.waitForTimeout(200);
await expect(page.getByRole("rowgroup")).toContainText("Цетин България");
});



test("TC-02: Search activity by keywords", async ({ page }) => {//Регистър на дейностите -търсене по ключови думи
await page.getByTestId('text-field-elementtype').fill('2');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.locator('.td-app').first().click();
await page.getByRole('row', { name: 'Приближи Маркирай на карта Преглед в панел детайли Скай Файбър АД Изграждане на ' }).locator('#table-row-btn-2').click();
await page.getByRole('button', { name: 'Планирани или текущи дейности по строителство, разполагане и монтаж - 1' }).click();
await page.getByRole('button', { name: 'Изграждане на ЕСМ Хасково-ГКПП Кап.Андреево' }).click();
await expect(page.getByText('2 бр.HDPE тръби Ф40+1 бр.ок', { exact: true })).toBeVisible();
});



 test("TC-03: Search activity By Data From", async ({ page }) => { //Регистър на дейностите -търсене по "Дата от"
 await DATE_DECEMBER (page);
 const { request, response } =
 await PLANED_DATE_FROM_CHEKING(page);
 const requestData = JSON.parse(request.postData());
 const responseData = await response.json();
 expect(responseData).toBeGreaterThan(0);
expect(requestData.activityenddateFrom).toEqual(1764540000000);
});



test('TC-04: Search activity By Data To', async ({ page }) => {
await DATE_TO_APRIL(page);
const { request, response } =
await PLANED_DATE_TO_CHEKING(page);
const requestData = JSON.parse(request.postData());
const responseData = await response.json();
expect(responseData).toBeGreaterThan(0);
expect(requestData.activityenddateTo).toEqual(1775768400000);
});

  


test("TC-05: Create new activity", async ({ page }) => { //Регистър на дейностите - Създаване на нова дейност
await page.getByRole("button", { name: "Създай нова дейност" }).click();
await page.getByTestId('textInput-externalidentifier').click();
await RANDOM_ACTIVITY_NAME(page);
await page.getByRole("textbox", { name: "Име на дейността" }).fill("Изграждане на оптично трасе");
await page.locator(".MuiSelect-select").first().click();
await page.locator('span.MuiListItemText-primary', { hasText: 'Монтаж' }).click();
await page.locator("#menu- > .MuiBackdrop-root").click();
await page.locator('#nav-tabpanel-createActivityTab > .content-panel > div > div:nth-child(6) > .MuiFormControl-root > .MuiInputBase-root > .MuiSelect-select').click();
await page.getByTestId('menuItem-Planned').click();
await page.locator("div:nth-child(12) > .MuiFormControl-root > .MuiInputBase-root > .MuiSelect-select",).click();
await page.locator("#menu-").getByText("Инфраструктурата за разполагане на ЕСМ").click();
await page.locator("#menu- > .MuiBackdrop-root").click();
await DATE_TO_APRIL (page);
await PLANED_DATE_NEW_ACTIVITY (page);
await page.getByRole("button", { name: "Запази" }).click();
await expect(page.getByRole('button', { name: 'Планирани или текущи дейности по строителство, разполагане и монтаж - 1' })).toBeVisible();
});




test("TC-06: Check buttons visability", async ({ page }) => {
await expect(page.locator('#table-row-btn-5')).toBeVisible();
await expect(page.getByRole("button", { name: "Търсене чрез полигон" })).toBeVisible();
await expect(page.getByRole("button", { name: "Търсене чрез правоъгълник" })).toBeVisible();
await expect(page.getByRole('button', { name: 'Създай нова дейност' })).toBeVisible();
await expect(page.getByRole("button", { name: "Експорт CSV" })).toBeVisible();
await expect(page.locator("#PlannedActivity_Public-export-excel-api")).toBeVisible();
await expect(page.getByRole("button", { name: "Опресни" })).toBeVisible();
await expect(page.getByRole("button", { name: "Затвори" })).toBeVisible();
});



test("TC-07: Search activities by rectangle", async ({ page }) => {
const pagination = page.locator('.MuiTablePagination-displayedRows');
const initialText = await pagination.textContent();
const initialTotal = Number(initialText.match(/от (\d+)/)[1]);
await page.getByRole("button", { name: "Търсене чрез правоъгълник" }).click();
await RETANGLE_BUTTON (page);
await expect(page.getByText('1-10 от')).toBeVisible();
});



test("TC-08: Search activities by Poly", async ({ page }) => { //Регистър на дейностите - Тест на бутон "Търсене чрез полигон"
await page.getByRole('button', { name: 'Търсене чрез полигон' }).click();
await POLY (page);
// const {end, total} = await DRAW_ON_CANVAS(page);
// const panel = page.locator('#nav-tabpanel-PlannedActivity_Public');

await expect(panel).toContainText(/от/);  // wait for data

// await expect(panel).toMatchAriaSnapshot(`
// - paragraph: 1-3 от 3
// `);
// // await expect(page.getByText('1-3 от 3')).toBeVisible();
await expect(panel).toContainText('1-3 от 3', {
  timeout: 15000
});
});




test("TC-09: Search activities by Territory", async ({ page }) => {
await page.getByTestId('autocomplete-geometry').fill('Плевен');
await page.getByRole('option', { name: 'Плевен', exact: true }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.locator('#nav-tabpanel-PlannedActivity_Public')).toContainText('1-10 от 10');
});
});
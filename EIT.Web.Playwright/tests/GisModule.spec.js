import { test, expect } from "@playwright/test";
import { LOGIN } from "../utils/constants";
import { user12 } from "../utils/constants";


test.describe('GIS module', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
});


test("TC-01: GIS_Search by type", async ({ page }) => {
  //Гис модул - търсене по тип инфраструктура - Инфраструтура за разполагане на ЕСМ
await page.getByRole("button", { name: "ГИС Модул" }).click();
await page.getByText("Търсене на инфраструктура").click();
await page.getByRole("button", { name: "Елементи от ЕСМ" }).click();
await page
    .getByRole("option", { name: "Инфраструктурата за разполагане на ЕСМ" })
    .click();
await page.getByRole("button", { name: "Търсене" }).click();
await expect(page.locator("#app")).toContainText("Инфраструктурата за разполагане на ЕСМ",);
});

 
test("TC-02: GIS_Search by type end organization", async ({ page }) => {
  //Гис модул - търсене по тип инфраструктура  и организация- Инфраструтура за разполагане на ЕСМ, организация - НРТУОРКС
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Търсене на инфраструктура').click();
  await page.getByRole('button', { name: 'Елементи от ЕСМ' }).click();
  await page.getByRole('option', { name: 'Инфраструктурата за разполагане на ЕСМ' }).click();
  await page.getByRole('combobox', { name: 'Организация' }).click();
  await page.getByRole('combobox', { name: 'Организация' }).fill('НЕТУОРКС -');
  await page.waitForTimeout(1000);
  await page.getByRole('option', { name: 'НЕТУОРКС - БЪЛГАРИЯ ЕООД' }).click();
  await page.getByRole('button', { name: 'Търсене' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('cell', { name: 'техническо съоръжение' }).first().click();
  await page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-3').click();
  await page.getByRole('button', { name: 'Точкови съоръжения от инфраструктурата за разполагане на ЕСМ - 1' }).click();
  await page.getByRole('button', { name: 'техническо съоръжение' }).click();
  await expect(page.getByTitle('117619271')).toBeVisible();
});


test("TC-03: GIS_Search by type end organization and area", async ({ page }) => {
  //Гис модул - търсене по тип инфраструктура  и организация- Инфраструтура за разполагане на ЕСМ, организация - НРТУОРКС, територия - Граф Игнатиева
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Търсене на инфраструктура').click();
  await page.getByRole('button', { name: 'Елементи от ЕСМ' }).click();
  await page.getByRole('option', { name: 'Инфраструктурата за разполагане на ЕСМ' }).click();
  await page.getByRole('combobox', { name: 'Организация' }).click();
  await page.getByRole('combobox', { name: 'Организация' }).fill('НЕТУОРКС -');
  await page.waitForTimeout(1000);
  await page.getByRole('option', { name: 'НЕТУОРКС - БЪЛГАРИЯ ЕООД' }).click();
  await page.getByRole('combobox', { name: 'Територия' }).click();
  await page.getByRole('combobox', { name: 'Територия' }).fill('граф игнатиево');
  await page.waitForTimeout(1000);
  await page.getByRole('option', { name: 'Граф Игнатиево' }).click();
  await page.getByRole('button', { name: 'Търсене' }).click();
  await page.getByRole('tab', { name: 'Инфраструктурата за разполагане на ЕСМ Инфраструктурата за разполагане на ЕСМ' }).first().click();
  await page.getByRole('cell', { name: 'Размер 970х500х300' }).click();
  await page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-3').click();
  await page.getByRole('button', { name: 'Точкови съоръжения от инфраструктурата за разполагане на ЕСМ - 1' }).click();
  await page.getByRole('button', { name: 'техническо съоръжение' }).click();
  await expect(page.getByText('г. Граф Игнатиево')).toBeVisible();
});



test("TC-04: GIS_Search by type end organization and keyWords", async ({ page }) => {
  //Гис модул - търсене по тип инфраструктура  и организация- Инфраструтура за разполагане на ЕСМ, организация - НРТУОРКС, ключови думи
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Търсене на инфраструктура').click();
  await page.getByRole('textbox', { name: 'Ключови думи' }).click();
  await page.getByRole('textbox', { name: 'Ключови думи' }).fill('мрежа');
  await expect(page.getByRole('textbox', { name: 'Ключови думи' })).toBeVisible();
  await page.getByRole('button', { name: 'Търсене' }).click();
  await page.getByRole('tab', { name: 'Елементи от ЕСМ Елементи от ЕСМ' }).nth(1).click();
  await page.waitForTimeout(3000);
  await expect(page.getByRole('rowgroup')).toMatchAriaSnapshot(`- cell "Комуникационна мрежа"`);

});


test("TC-05: GIS_Search by button - visible on the map", async ({ page }) => {
  //Гис модул - търсене на елементи, видими на картата
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Търсене на инфраструктура').click();
  await page.getByRole('button', { name: 'Елементи от ЕСМ' }).click();
  await page.getByRole('option', { name: 'Инфраструктурата за разполагане на ЕСМ' }).click();
  await page.getByRole('button', { name: 'Видими на картата' }).click();
  await page.getByRole('cell', { name: 'друго' }).first().click();
  await page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-0').click();
  await page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-1').click();
  });



  test("TC-06: GIS module - exist table buttons", async ({ page }) => {
  //Гис модул - Проверка бутони на атрибутна наблица
  
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Търсене на инфраструктура').click();
  await page.getByRole('button', { name: 'Елементи от ЕСМ' }).click();
  await page.getByRole('option', { name: 'Инфраструктурата за разполагане на ЕСМ' }).click();
  await page.getByRole('button', { name: 'Видими на картата' }).click();
  await page.getByRole('cell', { name: 'друго' }).first().click();
  await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-0')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-1')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-2')).toBeVisible();
  await expect(page.getByRole('row', { name: 'Приближи Маркирай на карта Ограничение по чл.12' }).locator('#table-row-btn-3')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Опресни' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Експорт в Excel' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Експорт CSV' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Затвори' })).toBeVisible();
  });



 test("TC-07: GIS_DownloadData", async ({ page }) => {
  //Гис модул - Проверка бутони на атрибутна наблица
    page.on('response', res => {
    if (res.url().includes('https://sipbg.gov.bg/EsriBg.IDP.EIT.BFF.API/bffServices/AdminServices/Services1')) {
      console.log('➡️', res.status(), res.url());
    }
  });
  await page.getByRole('button', { name: 'ГИС Модул' }).click();
  await page.getByText('Сваляне на физическа инфраструктура').click();
  await page.getByRole('combobox', { name: 'Община' }).click();
  await page.getByRole('combobox', { name: 'Община' }).fill('Каварна');
  await page.getByRole('option', { name: 'Община Каварна' }).click();
  await page.getByRole('button', { name: 'Генериране на данни' }).click();
  const success = page.locator('text=Успешно генериране на данни:').first();
  await expect(success).toBeVisible({ timeout: 15000 });
//   const response = await page.waitForResponse(
//   (response) =>
//     response.url().includes('https://sipbg.gov.bg/EsriBg.IDP.EIT.BFF.API/bffServices/AdminServices/Services1') &&
//     response.url().includes('/documents') &&
//     response.status() === 200,
//   { timeout: 10000 }  // Увеличаване на таймаут за изчакване
// );

// // Ако е нужно, може да добавиш допълнителна проверка за отговор от сървъра
// console.log('Response received:', response.status(), response.url());
});
});


import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';
import { REGISTER_OF_ANNOUNCEMENTS } from '../utils/common';


test.describe('RegisterOfAnnoincements', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
 await REGISTER_OF_ANNOUNCEMENTS (page);
});
  


test('TC-01: Register_AT_SearchByOrganization', async ({ page }) => {  //Регистър на обявленията - търсене по организация
await page.getByRole('combobox', { name: 'Организация' }).click();
await page.getByRole('combobox', { name: 'Организация' }).fill('община Айтос');
await page.waitForTimeout(2000);
await page.getByRole('option', { name: 'Община Айтос', exact: true }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.getByRole('rowgroup')).toContainText('Община Айтос');
});


test('TC-02: Register_AT_SearchByKeywords', async ({ page }) => {  //Регистър на обявленията - търсене по ключова дума
await page.getByRole('textbox', { name: 'Ключови думи' }).click();
await page.getByRole('textbox', { name: 'Ключови думи' }).fill('тест');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.getByRole('rowgroup')).toContainText('тест');
}); 



test('TC-03: Register_AT_Create new announcement', async ({ page }) => {  //Регистър на обявленията - търсене по ключова дума
await page.getByRole('button', { name: 'Създай ново обявление' }).click();
await page.getByTestId('textInput-externalidentifier').click();
 const randomValue =`${Math.floor(Math.random()*10)}${Math.floor(Math.random()*10)}${String.fromCharCode(97 + Math.floor(Math.random()*26))}`;
await page.getByTestId('textInput-externalidentifier').fill(randomValue);
await page.locator('div:nth-child(6) > .MuiFormControl-root > .MuiInputBase-root > .MuiSelect-select').first().click();
await page.getByTestId('menuItem-Article15').click();
await page.locator('.MuiSelect-select').first().click();
await page.getByTestId('menuItem-2').getByText('Газопреносна и газоразпределителна мрежа').click();
await page.locator('#menu- > .MuiBackdrop-root').click();
await page.getByRole('button', { name: 'Choose date' }).first().click();
while (
  !(
    await page.locator("div.MuiPickersCalendarHeader-label").textContent()
  )?.includes("април 2026")
) {
  await page.getByRole("button", { name: "Previous month" }).click();
}

await page.getByRole("gridcell", { name: "8", exact: true }).first().click();
await page.waitForTimeout(2000);
await page.getByRole("button", { name: "Запази" }).click();
await expect(page.getByRole('button', { name: 'Обявления за предоставяне на права за достъп до и съвместно ползване на физическ' })).toBeVisible();
});



 test("TC-04: Register_AT_Search Organization By DataFrom", async ({ page }) => {
 await page.getByRole('button', { name: 'Choose date' }).first().click();
 while (
  !(
    await page.locator("div.MuiPickersCalendarHeader-label").textContent()
  )?.includes("април 2026")
 ) {
  await page.getByRole("button", { name: "Previous month" }).click();
 }
    await page
      .getByRole("gridcell", { name: "8", exact: true })
      .first()
      .click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/JointUsage/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/JointUsage/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.publicationdateFrom).toEqual(1775595600000);
  });




  test("TC-05: Register_AT_Search Organization By DataTo", async ({ page }) => {
  await page.locator("div").filter({ hasText: /^до$/ }).getByLabel("Choose date").click();
   while (
  !(
    await page.locator("div.MuiPickersCalendarHeader-label").textContent()
  )?.includes("януари 2026")
 ) {
  await page.getByRole("button", { name: "Previous month" }).click();
 }
    await page
      .getByRole("gridcell", { name: "7", exact: true })
      .first()
      .click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/JointUsage/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/JointUsage/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.publicationdateTo).toEqual(1767736800000);
  });
});
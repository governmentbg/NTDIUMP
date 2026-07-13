import { test, expect } from "@playwright/test";
import { URL } from "../utils/constants";
import { drawOnCanvas, assertDateFromRequest } from "../utils/common";
import { REGISTER_OF_ANNOUNCEMENTS } from "../utils/common";


test.describe("PublicRegisterOfAnnouncements", () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await URL(page);
await REGISTER_OF_ANNOUNCEMENTS(page);
  });



test('TC-01: Register_AT_Search by Organization', async ({ page }) => {  //Регистър на обявленията - търсене по организация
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



 test("TC-03: Register_AT_Search Organization By DataFrom", async ({ page }) => {
 await page.getByRole('button', { name: 'Choose date' }).first().click();
 while (
  !(
    await page.locator("div.MuiPickersCalendarHeader-label").textContent()
  )?.includes("март 2026")
 ) {
  await page.getByRole("button", { name: "Previous month" }).click();
 }
    await page
      .getByRole("gridcell", { name: "2", exact: true })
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

    expect(requestData.publicationdateFrom).toEqual(1772402400000);
  });




  test("TC-04: Register_AT_Search Organization By DataTo", async ({ page }) => {
  await page.locator("div").filter({ hasText: /^до$/ }).getByLabel("Choose date").click();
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
    expect(requestData.publicationdateTo).toEqual(1775595600000);
  });

});
import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';




test.describe('RegisterOfInvitation', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
});


test('TC-01: Register_AT_SearchByIdentifier', async ({ page }) => { //Регистър на поканите за премахване на ЕСМ
await page.setViewportSize({ width: 1920, height: 1080});
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на поканите за премахване на ЕСМ').click();
await page.getByTestId('text-field-immovable').click();
await page.getByTestId('text-field-immovable').fill('123');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.getByRole('cell', { name: 'varna' }).first().click();
await page.getByRole('row', { name: 'Приближи Маркирай на карта Преглед в панел детайли 802 description 11.09.2025' }).getByTestId('row-button-replacePreviewFeatures').click();
await page.getByRole('button', { name: 'Регистър на поканите за премахване на ЕСМ по чл.66 ал.3 от ЗЕСМФИ - 1' }).click();
await page.getByRole('button', { name: '/ 11.09.2025 г.' }).click();
await expect(page.locator('#nav-tabpanel-detailsTab').getByText('456123')).toBeVisible();
});



// test('TC-02: Create a new invitation', async ({ page }) => { //Регистър на поканите за премахване на ЕСМ
// await page.setViewportSize({ width: 1920, height: 1080});
// await page.getByRole('button', { name: 'Регистри' }).click();
// await page.waitForTimeout(2000);
// await page.getByText('Регистър на поканите за премахване на ЕСМ').click();
// await page.getByRole('button', { name: 'Създай нова покана' }).click();
// await page.getByTestId('textInput-objectdescription').click();
// await page.getByTestId('textInput-objectdescription').fill('Оптично трасе');

// await page.getByTestId('datePicker-actdate').click();
// // await page.getByRole('button', { name: 'Choose date' }).first().click();
//   while (
//     !(
//       await page.locator("div.MuiPickersCalendarHeader-label").textContent()
//     )?.includes("април 2026")
//   ) {
//     await page.getByRole("button", { name: "Previous month" }).click();
//   }
//   await page.getByRole("gridcell", { name: "30", exact: true }).first().click();
//   await page.getByTestId('textInput-ekatte').click();
//   await page.getByTestId('textInput-ekatte').fill('678');
// await page.getByRole('button', { name: 'Choose date' }).nth(1).click();
//   while (
//     !(
//       await page.locator("div.MuiPickersCalendarHeader-label").textContent()
//     )?.includes("април 2026")
//   ) {
//     await page.getByRole("button", { name: "Previous month" }).click();
//   }
// await page.getByRole('button', { name: 'Choose date' }).nth(2).click();
//   while (
//     !(
//       await page.locator("div.MuiPickersCalendarHeader-label").textContent()
//     )?.includes("април 2026")
//   ) {
//     await page.getByRole("button", { name: "Previous month" }).click();
//   }
// });

});

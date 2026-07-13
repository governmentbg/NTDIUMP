import { test, expect } from "@playwright/test";
import { URL } from "../utils/constants";
import { user12 } from "../utils/constants";
import { drawOnCanvas, assertDateFromRequest } from "../utils/common";

test.describe("PublicRegisterOfInvitationsToRemoveECN", () => {
  test.beforeEach(async ({ page }) => {
  await new Promise(res => setTimeout(res, 2000));
  await URL(page);
  });

test('TC-01: Register_AT_Search By Identifier', async ({ page }) => { //Регистър на поканите за премахване на ЕСМ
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
});

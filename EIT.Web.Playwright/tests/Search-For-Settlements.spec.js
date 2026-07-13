import { test, expect } from '@playwright/test';
import { LOGIN} from '../utils/constants';



test.describe('Map search', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
});



test('TC-01: SearchBySettlements', async ({ page }) => {  //Търсене по населено място
await page.getByRole('button', { name: 'Карта' }).click();
await page.waitForTimeout(2000);
await page.getByRole('textbox', { name: 'Населени места' }).click();
await page.locator('input[name="settlements_autocomplete"]').fill('София');
await expect(page.getByText('Общ брой')).toBeVisible();
await expect(page.locator('div').filter({ hasText: /^Общ брой 1$/ }).nth(1)).toBeVisible();
await page.getByText('София (Община Столична, Област София (столица))').click({delay: 3000});
});



test('click on canvas', async ({ page }) => {
await page.getByRole('button', { name: 'Карта' }).click();
await page.getByRole('textbox', { name: 'Населени места' }).click();
await page.getByRole('textbox').fill('София');
await page.getByText('София (Община Столична, Област София (столица))').click();
await page.locator('canvas').click({
    position: {
      x: 827,
      y: 532
    }
  });
await page.getByRole('tab', { name: 'Детайли' }).click();
await expect(page.getByRole('tab', { name: 'Детайли' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Регистър на поканите за премахване на ЕСМ по чл.66 ал.3 от ЗЕСМФИ - 1' })).toBeVisible();
await page.waitForTimeout(2000);
});



test('TC-03: Buttons on the map', async ({ page }) => { 
await page.getByRole('button', { name: 'Карта' }).click();
await page.waitForTimeout(3000);

await page.getByLabel('Търсене').getByRole('button').click();

const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");

const startX = box.x + box.width * 0.40;  
const startY = box.y + box.height * 0.5; 


const endX = startX + 9;  
const endY = startY + 9;  


await page.mouse.move(startX, startY);
await page.mouse.down(); 
await page.mouse.move(endX, endY, { steps: 200});
await page.mouse.up();
await expect(page.getByRole('tab', { name: 'Детайли' })).toBeVisible();
});
});
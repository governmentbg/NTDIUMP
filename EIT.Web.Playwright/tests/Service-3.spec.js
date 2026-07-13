import { test, expect } from '@playwright/test';
import { LOGIN} from '../utils/constants';
import { drawOnCanvas } from "../utils/common";



test.describe('Service_3', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
});



test('TC-01: Service_3 Search by retangle', async ({ page }) => { //Изчертаване на правоъгълник
await page.getByRole('button', { name: 'Услуги' }).click();
await page. waitForTimeout(3000);
await page.getByText('Планирани и текущи дейности по изграждане', { exact: true }).click();
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Правоъгълник' }).click();
const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");

const startX = box.x + box.width * 0.6;
const startY = box.y + box.height * 0.3;

const endX = startX - 250;
const endY = startY + 150;

await page.mouse.move(startX, startY);
await page.mouse.down({ button: 'left' });
await page.mouse.move(endX, endY, { steps: 15 });
await page.mouse.up();
await page.waitForSelector('span.eit-tabs-item-text');
await expect (page.getByRole('tab', {name: 'Резултат - планирани или текущи дейности по строителство, разполагане и монтаж'})).toBeVisible();
await page.waitForTimeout (3000);
const locator= page.locator('#nav-tabpanel-payloadTableId1');
await expect(page.locator('div').filter({ hasText: /^(\d+-\d+)\s+от\s+\d+$/ }).nth(3)).toHaveText(/^\d+-\d+\s+от\s+\d+$/); 
});



test('TC-02: Service_3 Search by cyrcle', async ({ page }) => { //Изчертаване на окръжност
await page.getByRole('button', { name: 'Услуги' }).click();
await page.waitForTimeout(3000);
await page.getByText('Планирани и текущи дейности по изграждане', { exact: true }).click();
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Окръжност' }).click();
const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");

const startX = box.x + box.width * 0.6;
const startY = box.y + box.height * 0.3;

const endX = startX - 250;
const endY = startY + 150;

await page.mouse.move(startX, startY);
await page.mouse.down({ button: 'left' });
await page.mouse.move(endX, endY, { steps: 15 });
await page.mouse.up();
await page.waitForTimeout(1000);
await page.waitForSelector('span.eit-tabs-item-text');
await expect (page.getByRole('tab', {name: 'Резултат - планирани или текущи дейности по строителство, разполагане и монтаж'})).toBeVisible();
await page.waitForTimeout (3000);
const locator= page.locator('#nav-tabpanel-payloadTableId1');
await expect(page.locator('div').filter({ hasText: /^(\d+-\d+)\s+от\s+\d+$/ }).nth(3)).toHaveText(/^\d+-\d+\s+от\s+\d+$/); 
});
 


test('TC-03: Service_3 Search by poly', async ({ page }) => { //Изчертаване на полигон
await page.getByRole('button', { name: 'Услуги' }).click();
await page.waitForTimeout(3000);
await page.getByText('Планирани и текущи дейности по изграждане', { exact: true }).click();
await page.getByRole('button', { name: 'Напред' }).click();
await expect(page.locator('#nav-tabpanel-servicesTab')).toContainText('Оградете на картата район на интерес, за който искате да получите информация за планирани или текущи дейности по строителство, разполагане и монтаж на физическа инфраструктура, както и информация за ограничения в достъпа, ако има такива, като използвате някой от следните инструменти:');
await page.getByRole('button', { name: 'Полигон' }).click();

const poly = await drawOnCanvas(page);
await page.waitForSelector('span.eit-tabs-item-text');
await expect (page.getByRole('tab', {name: 'Резултат - планирани или текущи дейности по строителство, разполагане и монтаж'})).toBeVisible();
await page.waitForTimeout (3000);
const locator= page.locator('#nav-tabpanel-payloadTableId1');
await expect(page.locator('div').filter({ hasText: /^(\d+-\d+)\s+от\s+\d+$/ }).nth(3)).toHaveText(/^\d+-\d+\s+от\s+\d+$/); 
});
});

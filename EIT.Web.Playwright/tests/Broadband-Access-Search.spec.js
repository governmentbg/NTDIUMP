import { test, expect } from '@playwright/test';
import { LOGIN} from '../utils/constants';



test.describe('BroadbandAccessSearch', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
});


test('TC-01: Search By Address', async ({ page }) => { 
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page.getByText('Търсене на данни').click();
await page.waitForTimeout(1000);
await page.getByRole('combobox', { name: 'Търсене по адрес Търсене по населено място' }).click();
await page.getByRole('combobox', { name: 'Търсене по адрес Търсене по населено място' }).fill('Пловдив');
await page.getByRole('option', { name: 'Пловдив, Община Пловдив, Област Пловдив' }).click();
await page.getByRole('button', { name: 'Clear' }).click();
await page.getByRole('combobox', { name: 'Търсене по адрес Търсене по населено място' }).fill('Пловдив');
await page.locator('#searching-field-option-0').click();
await expect(page.getByText('Налична мрежа на адрес: Пловдив')).toBeVisible();
});



test('TC-02: Search By Town ', async ({ page }) => { 
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page. waitForTimeout(2000);
await page.getByText('Търсене на данни').click();
await page.locator('#searching-field').nth(1).fill('Варна');
await page.getByRole('option', { name: 'гр. Варна, общ. Варна, обл. Варна' }).click();
await expect(page.getByText('Налична мрежа в населено място: гр. Варна, общ. Варна, обл. Варна')).toBeVisible();
await page.getByTestId('iconButton-open-info').click();
await expect(page.getByText('Информация за широколентова мрежа')).toBeVisible();
await expect(page.getByTestId('iconButton-geometry')).toBeVisible();
await page.getByRole('button', { name: 'Приближи' }).click();
await expect(page.getByTestId('iconButton-mark')).toBeVisible();
await page.getByRole('button', { name: 'Маркирай' }).click();
// await page.screenshot({path: 'screenshot.png', fullPage: true});
});



test('TC-03: Search By Point', async ({ page }) => { 
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page.getByText('Търсене на данни').click();
await page.getByRole('textbox', { name: 'Населени места' }).click();
await page.getByRole('textbox').fill('София');
await page.getByText('София (Община Столична, Област София (столица))').click();
await page.getByRole('button', { name: 'Точка' }).click();
const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const clickX = box.x + box.width * 0.4;
const clickY = box.y + box.height * 0.5;
await Promise.all([
  page.waitForResponse(resp => resp.url().includes('/BroadbandAccess/Search') && resp.ok()),
  page.mouse.click(clickX, clickY)
]);
await page.waitForSelector('span.eit-tabs-item-text', { state: 'visible' });
await expect(page.getByTestId('iconButton-open-info')).toBeVisible();
await page.getByTestId('iconButton-open-info').click();
await expect(page.locator('#nav-tabpanel-broadbandTab')).toContainText('Информация за широколентова мрежа');
});
});


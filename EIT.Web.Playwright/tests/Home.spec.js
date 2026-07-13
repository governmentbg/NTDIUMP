import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';


test.describe('Home', () => {
test.beforeEach(async ({ page }) => {
await LOGIN(page);
});

test('TC-01: Home_chanche a number of resolved diputes', async ({ page }) => { 
await login(page);
await page.getByRole('button', { name: 'Начало' }).click();
await page.locator('.arrow-container > img').click();
await page.getByRole('button', { name: 'Актуализация на данни за брой разрешени спорове' }).click();
await page.getByRole('button', { name: 'Промяна на брой' }).click();
await page.getByRole('spinbutton', { name: 'Брой разрешени спорове' }).click();
await page.getByRole('spinbutton', { name: 'Брой разрешени спорове' }).fill('15');
await page.getByRole('button', { name: 'Запази' }).click();
await page.getByRole('button', { name: 'Отказ' }).click();
await expect(page.locator('#app')).toContainText('15');
await page.getByRole('button', { name: 'Актуализация на данни за брой разрешени спорове' }).click();
await page.getByRole('button', { name: 'Промяна на брой' }).click();
await page.getByRole('spinbutton', { name: 'Брой разрешени спорове' }).click();
await page.getByRole('spinbutton', { name: 'Брой разрешени спорове' }).fill('14');
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Запази' }).click();
await page.getByRole('button', { name: 'Отказ' }).click();
});
});
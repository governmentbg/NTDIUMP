import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';
import { POINT, POLY} from "../utils/common";
import { SERVICE_ONE_STEPS, RECTANGLE, SERVICE_ONE_CHEKING } from '../page.js/Service-1-2';


test.describe('Service_1', () => {
test.beforeEach(async ({ page }) => {
await LOGIN(page);
await SERVICE_ONE_STEPS (page);
});



test('TC-01: Search by rectangle', async ({ page }) => { 
await RECTANGLE (page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_ONE_CHEKING(page);
});



test('TC-02: Search by point', async ({ page }) => { //Търсене, чрез изчертаване на окръжност
await POINT (page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_ONE_CHEKING(page);
});



test('TC-03: Search by poly', async ({ page }) => { //Търсене, чрез изчертаване на полигон
await POLY (page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_ONE_CHEKING(page);
});
});
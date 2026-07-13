import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';
import { POINT, SERVICE_TWO_STEPS, POLY, } from '../utils/common';
import { SERVICE_TWO_CHEKING, RECTANGLE } from '../page.js/Service-1-2';


test.describe('Service_2', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
 await SERVICE_TWO_STEPS (page);
});


test('TC-01: Search by retangle', async ({ page }) => { //Заявяване, чрез изчертаване на правоъгълник
await RECTANGLE (page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_TWO_CHEKING(page);
});



test('TC-02: Search by point', async ({ page }) => { //Зявяване, чрез изчертаване на точка
await POINT(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_TWO_CHEKING(page);
}); 



test('TC-03: Search by poly', async ({ page }) => { //Зявяване, чрез изчертаване на полигон
await POLY (page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Заяви резултат' }).click();
await SERVICE_TWO_CHEKING(page);
});  
});

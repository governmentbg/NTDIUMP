import { test, expect } from '@playwright/test';
import { LOGIN, selectService4, ScrollToBottom } from '../utils/constants';
import {Register_Service_3} from '../utils/constants';
import { SERVICE_4} from '../utils/common';



test.describe('Service_4', () => {
test.beforeEach(async ({ page }) => {
await LOGIN(page);
// await SERVICE_4(page);
});


test('TS-01: Service_4_SearchByTypeAndName', async ({ page }) => { //Търсене по тип орган (Мрежови оператор) и име 
await selectService4(page);
await ScrollToBottom(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Мрежови оператор', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).fill('Илюжъ');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'ИЛЮЖЪН НЕТ ЕООД, Бургас, ул. Иеайло №' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('cell', { name: 'ИЛЮЖЪН НЕТ ЕООД' })).toBeVisible();
});



test('TC-02: Service_4_SearchByOperator_Municipality', async ({ page }) => { //Търсене по тип орган (Мрежови оператор или община) и име
await selectService4(page);
await ScrollToBottom(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Мрежови оператор или община' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).fill('община злат');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Община Златица' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('Община Златица');
await page.getByRole('combobox', { name: 'Име на орган' }).fill('ЕВН');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: '"ЕВН България Електроснабдяване" АД' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('ЕВН България Електроснабдяване" АД');
});



test('TC-03: Service_4_Regulator', async ({ page }) => { //Търсене по тип орган (Регулатор) и име
await selectService4(page);
await ScrollToBottom(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.waitForTimeout(3000);
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Регулатор' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).fill('КРС');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Комисия за регулиране на съобщенията (КРС), гр. София 1000' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('КРС');
});



test('TC-04: Service_4_Kompetenten organ', async ({ page }) => { //Търсене по тип орган (Компетентен орган) и име
await selectService4(page);
await ScrollToBottom(page);
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Компетентен орган', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).fill('ДППИ');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Държавно предприятие „Пристанищна инфраструктура” (ДППИ)'}).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('ДППИ');
});



test('TC-05: Service_4_Oblastna administraciq', async ({ page }) => { //Търсене по тип орган (Областна администрация) и име
await selectService4(page);
await ScrollToBottom(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Областна администрация', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.waitForTimeout(1000);
await page.getByRole('combobox', { name: 'Име на орган' }).fill('Пловдив');
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Областна администрация Пловдив'}).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('ОА Пловдив');
});


test('TC-06: Service_4_Obstinska administraciq', async ({ page }) => { //Търсене по тип орган (Общинска администрация) и име
await selectService4(page);
await ScrollToBottom(page);
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.getByRole('option', { name: 'Общинска администрация', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).fill('Ново село');
await page.getByRole('option', { name: 'Община Ново село'}).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('Община Ново село');
});



test('TC-07: Service_4_Rajonna administraciq', async ({ page }) => { //Търсене по тип орган (Районна администрация) и име
await selectService4(page);
await ScrollToBottom(page);
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Районна администрация', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.waitForTimeout(1000);
await page.getByRole('combobox', { name: 'Име на орган' }).fill('Средец');
await page.getByRole('option', { name: 'Районна администрация - Средец (Столична)'}).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('РА Средец (Столична)');
});


test('TC-08: Service_4_Drug kompetenten organ', async ({ page }) => { //Търсене по тип орган (Друг компетентен орган) и име
await selectService4(page);
await ScrollToBottom(page);
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
await page.waitForTimeout(1000);
await page.getByRole('option', { name: 'Друг компетентен орган', exact: true }).click();
await page.getByRole('combobox', { name: 'Име на орган' }).click();
await page.waitForTimeout(1000);
await page.getByRole('combobox', { name: 'Име на орган' }).fill('ДНСК');
await page.getByRole('option', { name: 'Дирекция за национален строителен контрол (ДНСК)'}).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await page.getByRole('button', { name: 'Търсене навсякъде' }).click();
await expect(page.getByRole('rowgroup')).toContainText('ДНСК');
});



test('TC-09: Service_4SearchByGeometry', async ({ page }) => { //Изчертаване на правоъгълник
await selectService4(page);
await ScrollToBottom(page);
await page.getByRole('button', { name: 'Напред' }).click();
await page.waitForTimeout(1000);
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
await page. waitForTimeout(3000);
await page.waitForSelector('span.eit-tabs-item-text');
await expect (page.getByRole('tab', {name: 'Резултат - компетентни органи, правомощия и оператори'})).toBeVisible();
await page.waitForTimeout (3000);
const locator = page.locator('#nav-tabpanel-payloadTableId2');
await expect(locator).toContainText(/-10\s*от/i);
await locator.click();
});
});
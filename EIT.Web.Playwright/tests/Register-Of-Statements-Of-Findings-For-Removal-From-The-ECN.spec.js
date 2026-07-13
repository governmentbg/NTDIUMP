import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';



test.describe('RegisterOfStatements', () => {
test.beforeEach(async ({ page }) => {
await LOGIN(page);
});


test('TC-01: Register_AT_SearchByFIOwner', async ({ page }) => {  //Регистър на констативните актове - търсене по собственик на ФИ
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('combobox', { name: 'Собственик на ФИ' }).click();
await page.getByRole('combobox', { name: 'Собственик на ФИ' }).fill('А1 БЪЛГАРИЯ');
await page.waitForTimeout(2000);
await page.getByRole('option', { name: 'А1 БЪЛГАРИЯ ЕАД', exact: true }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.getByRole('rowgroup')).toContainText('А1 БЪЛГАРИЯ ЕАД');
});



test('TC-02: Register_AT_SearchByNetworkOwner', async ({ page }) => {  //Регистър на констативните актове - търсене по собственик на мрежа
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('combobox', { name: 'Собственик на мрежа' }).click();
await page.getByRole('combobox', { name: 'Собственик на мрежа' }).fill('НЕТ 8');
await page.getByRole('option', { name: 'НЕТ 8 ПЛЮС ЕООД' }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.getByRole('rowgroup')).toContainText('НЕТ 8 ПЛЮС ЕООД');
});




test('TC-03:Register_AT_SearchByViolationfindings', async ({ page }) => {  //Регистър на констативните актове - търсене по установени нарушения
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('textbox', { name: 'Установени нарушения' }).click();
await page.getByRole('textbox', { name: 'Установени нарушения' }).fill('липса');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.waitForTimeout(2000);
await page.getByRole('cell', { name: '6', exact: true }).click();
await page.getByRole('row', { name: 'Преглед в панел детайли 6 03.' }).locator('#table-row-btn-0').click();
await page.getByRole('button', { name: 'Регистър на констативните актове за премахване на ЕСМ - 1' }).click();
await page.getByRole('button', { name: '№: 6 /Дата: 03.06.2025 г' }).click();
await expect(page.locator('#nav-tabpanel-detailsTab')).toContainText('Липса на разрешение за поставяне');
});



test('TC-04: Register_AT_SearchByViolatedregulations', async ({ page }) => {  //Регистър на констативните актове - търсене по нарушени разпоредби
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('textbox', { name: 'Нарушени разпоредби' }).click();
await page.getByRole('textbox', { name: 'Нарушени разпоредби' }).fill('да');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.getByRole('cell', { name: '4044' }).click();
await page.getByRole('row', { name: 'Преглед в панел детайли 4044' }).locator('#table-row-btn-0').click();
await page.getByRole('button', { name: 'Регистър на констативните актове за премахване на ЕСМ - 1' }).click();
await page.getByRole('button', { name: '№: 4044 /Дата: 15.09.2025 г' }).click();
await expect(page.locator('#nav-tabpanel-detailsTab')).toContainText('да');
});


test('TC-05: Register_AT_SearchByParcelId', async ({ page }) => {  //Регистър на констативните актове - търсене по идентификатор на имот
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('textbox', { name: 'Идент. на имот' }).click();
await page.getByRole('textbox', { name: 'Идент. на имот' }).fill('456');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await page.getByRole('cell', { name: '4443' }).click();
await page.getByLabel('Преглед в панел детайли').click();
await page.getByRole('button', { name: 'Регистър на констативните актове за премахване на ЕСМ - 1' }).click();
await page.getByRole('button', { name: '№: 4443 /Дата: 17.09.2025 г' }).click();
await page.getByText('2000456').click();
await expect(page.locator('#nav-tabpanel-detailsTab')).toContainText('2000456');
});



test('TC-06: Create a new statlement of findings', async ({ page }) => {  //Регистър на констативните актове - търсене по идентификатор на имот
await page.getByRole('button', { name: 'Регистри' }).click();
await page.waitForTimeout(2000);
await page.getByText('Регистър на констативните актове за премахване на ЕСМ').click();
await page.getByRole('button', { name: 'Create a new statement of' }).click();
await page.getByRole('combobox', { name: 'Собственик на физическата инфраструктура Собственик на мрежа' }).click();
await page.getByRole('combobox', { name: 'Собственик на физическата инфраструктура Собственик на мрежа' }).fill('тре');
await page.getByRole('option', { name: 'АССО - ЙОРДАНКА ТРЕНДАФИЛОВА ЕТ' }).click();
await page.locator('#nav-tabpanel-createActTab div').filter({ hasText: /^Собственик на мрежа$/ }).getByTestId('autocomplete-textInput').click();
await page.locator('#nav-tabpanel-createActTab div').filter({ hasText: /^Собственик на мрежа$/ }).getByTestId('autocomplete-textInput').fill('мин');
await page.getByRole('option', { name: 'АЛБЕНА - МИНЧО ФИЛИН ЕТ' }).click();
await page.getByRole('button', { name: 'Запази' }).click();
await expect(page.getByRole('button', { name: 'Регистър на констативните актове за премахване на ЕСМ - 1' })).toBeVisible();
});

});
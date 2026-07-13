import { test, expect } from '@playwright/test';
import { LOGIN } from '../utils/constants';



test.describe('UserRegister', () => {
test.beforeEach(async ({ page }) => {
 await LOGIN(page);
});


test('TC-01: SearchByOrganization', async ({ page }) => {    //Потребители - Регистър всички организации - търсене по организация
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Потребители' }).click();
  await page.getByText('Всички организации').click();
  await page.locator('.MuiGrid-root.MuiGrid-container.MuiGrid-item.MuiGrid-grid-xs-12.MuiGrid-grid-sm-12.MuiGrid-grid-md-12 > .MuiPaper-root > .MuiGrid-root.MuiGrid-item.MuiGrid-grid-xs-12.css-1wxaqej > div > .MuiTabs-root > .MuiTabs-scroller > .MuiTabs-indicator').click();
  await page.getByRole('button', { name: 'Потребители' }).click();
  await page.getByText('Всички организации').click();
  await page.locator('.MuiGrid-root.MuiGrid-container.MuiGrid-item.MuiGrid-grid-xs-12.MuiGrid-grid-sm-12.MuiGrid-grid-md-12 > .MuiPaper-root > .MuiGrid-root.MuiGrid-item.MuiGrid-grid-xs-12.css-1wxaqej > div > .MuiTabs-root > .MuiTabs-scroller > .MuiTabs-indicator').click();
  await page.getByRole('combobox', { name: 'Име' }).click();
  await page.getByRole('combobox', { name: 'Име' }).fill('Нетуоркс -');
  await page.getByRole('option', { name: 'НЕТУОРКС - БЪЛГАРИЯ ЕООД' }).click();
  await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
  await expect(page.getByRole('rowgroup')).toContainText('НЕТУОРКС - БЪЛГАРИЯ ЕООД');
});


test('TC-02: SearchByEIK', async ({ page }) => {    //Потребители - Регистър всички организации - търсене по ЕИK
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Всички организации').click();
await page.locator('.MuiGrid-root.MuiGrid-container.MuiGrid-item.MuiGrid-grid-xs-12.MuiGrid-grid-sm-12.MuiGrid-grid-md-12 > .MuiPaper-root > .MuiGrid-root.MuiGrid-item.MuiGrid-grid-xs-12.css-1wxaqej > div > .MuiTabs-root > .MuiTabs-scroller > .MuiTabs-indicator').click();
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Всички организации').click();
await page.locator('.MuiGrid-root.MuiGrid-container.MuiGrid-item.MuiGrid-grid-xs-12.MuiGrid-grid-sm-12.MuiGrid-grid-md-12 > .MuiPaper-root > .MuiGrid-root.MuiGrid-item.MuiGrid-grid-xs-12.css-1wxaqej > div > .MuiTabs-root > .MuiTabs-scroller > .MuiTabs-indicator').click();
await page.getByRole('textbox', { name: 'ЕИК' }).click();
await page.getByRole('textbox', { name: 'ЕИК' }).fill('117619271');
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.getByRole('rowgroup')).toMatchAriaSnapshot(`- cell /\\d+/`);
});


test('TC-03: SearchByNtaionality', async ({ page }) => {    //Потребители - Регистър всички организации - търсене по националност
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Всички организации').click();
await page.getByTitle('-1').click();
await page.getByRole('option', { name: 'Българска' }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.locator('.td-app').first()).toBeVisible();
await page.getByText('БългарскаНационалност').click();
await page.getByRole('option', { name: 'Чуждестранна' }).click();
await page.getByRole('button', { name: 'Филтриране', exact: true }).click();
await expect(page.locator('.td-app').first()).toBeVisible();
});


test('TC-04: TestOfButtonsZoomAndHighlight', async ({ page }) => {    //Потребители - Регистър всички организации - Тест на бутони приближи и маркирай организация/зона на отговорност
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Всички организации').click();
await page.waitForTimeout(2000);
await page.locator('.td-app').first().click();
await page.locator('.tr-app > div:nth-child(6)').first().click();
await page.getByRole('row', { name: 'Приближи и маркирай организацията Приближи и маркирай зоната на отговорност Прег' }).locator('#table-row-btn-0').click();
await page.screenshot({path: 'screenshot.png', fullPаge: true});
await page.locator('.tr-app > div:nth-child(6)').first().click();
await page.getByRole('row', { name: 'Приближи и маркирай организацията Приближи и маркирай зоната на отговорност Прег' }).locator('#table-row-btn-1').click();
await page.screenshot({path: 'screenshot.png', fullPаge: true});
});


test('TC-05: EditingOrganiztionEIK', async ({ page }) => { //Потребители - Регистър всички организации - Редактирне ЕИК на организация 
const newEik = '45657';
const oldEik = '45656';  

await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Потребители' }).click();
await page.waitForLoadState();
await expect(page.locator("#heading")).toBeVisible();
await page.getByText('Всички организации').click({delay: 3000});
await page.waitForLoadState();
await expect(page.getByRole("table")).toBeVisible();
await page.locator('.td-app').first().click();
await page.locator('.tr-app > div:nth-child(6)').first().click();
await page.locator('.tr-app > div:nth-child(5)').first().click();
await page.getByRole('row', { name: 'Приближи и маркирай организацията Приближи и маркирай зоната на отговорност Прег' }).locator('#table-row-btn-3').click();
await page.getByRole('spinbutton', { name: 'ЕИК на организацията' }).click();
await page.getByRole('spinbutton', { name: 'ЕИК на организацията' }).fill(newEik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await page.getByRole('button', { name: 'Редактирай' }).click();
await expect(page.getByText('Успешно редактирана организация!')).toBeVisible();
await page.getByRole('button', { name: 'Опресни' }).click();
await expect(page.getByRole('cell', { name: newEik })).toBeVisible();
await page.locator('.tr-app > div:nth-child(5)').first().click();
await page.getByRole('row', { name: 'Приближи и маркирай организацията Приближи и маркирай зоната на отговорност Прег' }).locator('#table-row-btn-3').click();
await page.getByRole('spinbutton', { name: 'ЕИК на организацията' }).click();
await page.getByRole('spinbutton', { name: 'ЕИК на организацията' }).fill(oldEik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await page.getByRole('button', { name: 'Редактирай' }).click();
await expect(page.getByText('Успешно редактирана организация!')).toBeVisible();
await page.getByRole('button', { name: 'Опресни' }).click();
});



test('TC-06: VisibleButtons', async ({ page }) => { //Потребители - Регистър всички организации - Визуализация на бутоните на регистъра
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Потребители' }).click();
await page.waitForLoadState();
await expect(page.locator("#heading")).toBeVisible();
await page.getByText('Всички организации').click({delay: 3000});
await page.waitForLoadState();
await expect(page.getByRole('button', { name: 'Затвори' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Експорт CSV' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Експорт в Excel' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Опресни' })).toBeVisible();
});
});

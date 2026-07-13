import { test, expect } from '@playwright/test';
import { URL} from '../utils/constants';
import { RANDOM_EMAIL} from '../utils/common';


test.describe('RegisterForm', () => {
test.beforeEach(async ({ page }) => {
await URL(page);
});


  
test('Check invalid email', async ({ page }) => {
await page.getByTestId('profile-menu-button').click();
await page.getByTestId('profile-button-registerButton').getByText('Регистрация').click();
await page.locator('#languageDropdown').click();
await page.getByRole('button', { name: 'Български' }).click();
await page.getByRole('checkbox', { name: 'ЕИТ' }).check();
await page.getByRole('button', { name: 'НАПРЕД ' }).click();
await page.locator('#Input_Name').click();
await page.locator('#Input_Name').fill('test');
await page.locator('#Input_LastName').click();
await page.locator('#Input_LastName').fill('test');
await page.locator('#Input_Position').click();
await page.locator('#Input_Position').fill('1');
await page.locator('#Input_Phone').click();
await page.locator('#Input_Phone').fill('234');
await page.locator('#Input_Email').click();
await page.locator('#Input_Email').fill('test12.bg');
await page.getByRole('button', { name: 'НАПРЕД ' }).click();
await expect(page.getByText('Невалиден \'Имейл\'')).toBeVisible();
});
});

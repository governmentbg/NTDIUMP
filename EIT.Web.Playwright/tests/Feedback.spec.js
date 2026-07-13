import { test, expect } from "@playwright/test";
import { LOGIN } from "../utils/constants";
import { REGISTER_BUTTON } from "../utils/constants";
import { drawOnCanvas } from "../utils/common";

test.describe('Feedback', () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
});


test("TC-01: Sent feedback", async ({ page }) => {
await page.getByTestId('feedback-menu-button').click();
await page.getByTestId('textInput-to').click();
await page.getByTestId('textInput-to').press('CapsLock');
await page.getByTestId('textInput-to').fill('МТС');
await page.getByTestId('selectInput-typeid').getByRole('button').click();
await page.getByTestId('menuItem-1').click();
await page.getByTestId('textInput-subject').fill('ТЕСТ');
await page.getByTestId('textInput-text').fill('ТЕСТ');
await page.getByRole('button', { name: 'Изпрати' }).click();
await expect(page.getByText('Няма идентифицирани обекти')).toBeVisible();
});



test("TC-02: Change status", async ({ page }) => {
await page.getByRole('button', { name: 'Профил' }).click();
await page.getByText('Постъпили писма от обратната връзка').click();
await page.locator('.td-app').first().click();
await page.getByRole('row', { name: 'Преглед в панел детайли Писмо 11.05.2026 05:46:08 n.grigorova@esribulgaria.com' }).locator('#table-row-btn-0').click();
await page.getByRole('button', { name: 'Подадено' }).click();
await page.getByRole('option', { name: 'В процес на изпълнение' }).click();
await page.getByRole('button', { name: 'Запази промените' }).click();
await expect(page.getByRole('cell', { name: 'В процес на изпълнение' })).toBeVisible();
await page.locator('.td-app').first().click();
await page.getByRole('row', { name: 'Преглед в панел детайли Писмо 11.05.2026 05:46:08 n.grigorova@esribulgaria.com' }).locator('#table-row-btn-0').click();
await page.getByRole('button', { name: 'В процес на изпълнение' }).click();
await page.getByRole('option', { name: 'Подадено' }).click();
await page.getByRole('button', { name: 'Запази промените' }).click();
await expect(page.locator('.tr-app > div:nth-child(9)').first()).toBeVisible();
await page.locator('.tr-app > div:nth-child(9)').first().click();
await expect(page.locator('.tr-app > div:nth-child(10)')).toBeVisible();
});   
});
import { expect } from "@playwright/test";

//BroadbandAccess create investment
export const DATE_FROM_INVESTMENT = async (page) => {
await page.getByTestId('datePicker-projectstartdate').getByRole('button', { name: 'Choose date' }).click();
while (!(
await page.locator("div.MuiPickersCalendarHeader-label").textContent())?.includes("април 2026")) {
await page.getByRole("button", { name: "Previous month" }).click();}
await page.getByRole("gridcell", { name: "30", exact: true }).first().click();
await page.waitForTimeout(2000);
}


export const DATE_TO_INVESTMENT = async (page) => {
await page.getByTestId('datePicker-projectenddate').getByRole('button', { name: 'Choose date' }).click();
while (!(await page.locator("div.MuiPickersCalendarHeader-label").textContent())?.includes("май 2026")) {
await page.getByRole("button", { name: "Next month" }).click();}
await page.getByRole("gridcell", { name: "30", exact: true }).first().click();
await page.waitForTimeout(2000);
}

export const CREATE_NEW_INVESTMENT = async (page) => {
await page.getByRole('button', { name: 'Широколентов достъп' }).click();
await page.getByText('Създаване на инвестиционни намерения').click();
}

export const IVNESTMENT_NAME = async(page) => {
await page.getByTestId('textInput-projectname').click();
const randomValue =
`${Math.floor(Math.random()*10)}${Math.floor(Math.random()*10)}${String.fromCharCode(97 + Math.floor(Math.random()*26))}`;
await page.getByTestId('textInput-projectname').fill(randomValue);
}


export const SUBMIT = async (page) => {
await page.getByTestId('button-submot').click();
await expect(page.getByText('Няма идентифицирани обекти')).toBeVisible();
await page.getByText('Успешно създаден обект!').click();
}
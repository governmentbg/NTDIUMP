import { test, expect } from "@playwright/test";
import { LOGIN } from "../utils/constants";
import { user12 } from "../utils/constants";
import { openCreateOrganization  } from "../utils/common";

test.describe("Organization", () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await LOGIN(page);
});



test.skip('TC- 01: Create new organization', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
function generateEIK() {
  const length = Math.floor(Math.random() * 5) + 9; // 9–13
  let eik = '';
  for (let i = 0; i < length; i++) {
    eik += Math.floor(Math.random() * 10);
  }
  return eik;
}

function uniqueString(prefix) {
  return `${prefix}-${Date.now().toString().slice(0, 3)}`;
}

const eik = generateEIK();
const name = uniqueString('OrgName');
const fullName = uniqueString('Organization Name');
const shortname = uniqueString('Organization Name');
const email = `user-${Date.now()}@example.com`;
const phone = `08${Math.floor(10 + Math.random() * 9)}`;
const address = uniqueString('Sofia, bul. Bulgaria');
const website = `https://site-${Date.now()}.com`;

await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(eik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await page.getByRole('button', { name: 'Тип организация * Изберете' }).click();
await page.getByTestId('menu-item-typeid-1').click();
await page.getByRole('textbox', { name: 'Пълно наименование *' }).fill(fullName);
await page.getByTestId('createOrganization-textInput-shortname').fill(shortname);
await page.getByTestId('createOrganization-textInput-address').fill(address);

await page.getByTestId('createOrganization-textInput-phonenumber').fill(phone);

await page.getByTestId('createOrganization-textInput-email').fill(email);

await page.getByTestId('createOrganization-textInput-website').fill(website);
await page.getByRole('button', { name: 'Статус на организацията * Изберете статус' }).click();
await page.getByTestId('menu-item-statusid-2').click();
await page.getByTestId('createOrganization-textInput-statusdescription').click();
await page.getByTestId('createOrganization-textInput-statusdescription').fill('актив');
await page.getByRole('button', { name: 'Създай' }).click();
// await page.getByText('Успешно създадена организация!').toBeVisible();
await expect(page.getByText('Няма идентифицирани обекти')).toBeVisible();
});




test.skip('TC-02: Should show error message when required field is empty', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
function generateEIK() {
  const length = Math.floor(Math.random() * 5) + 9; // 9–13
  let eik = '';
  for (let i = 0; i < length; i++) {
    eik += Math.floor(Math.random() * 10);
  }
  return eik;
}

function uniqueString(prefix) {
  return `${prefix}-${Date.now().toString().slice(0, 3)}`;
}

const eik = generateEIK();
const name = uniqueString('OrgName');
const fullName = uniqueString('Organization Name');
const shortname = uniqueString('Organization Name');
// const email = `user-${Date.now()}@example.com`;
const phone = `08${Math.floor(10 + Math.random() * 9)}`;
const address = uniqueString('Sofia, bul. Bulgaria');
const website = `https://site-${Date.now()}.com`;
await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(eik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();

await page.getByRole('button', { name: 'Тип организация * Изберете' }).click();
await page.getByTestId('menu-item-typeid-1').click();

await page.getByRole('textbox', { name: 'Пълно наименование *' }).fill(uniqueString('Org'));

await page.getByTestId('createOrganization-textInput-email').click();
await page.getByRole('button', { name: 'Създай' }).click();

await expect(page.getByText('Моля, попълнете задължителните полета')).toBeVisible();
});




test.skip('TC-03: Should show error message when Email Is Invalid', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
function generateEIK() {
  const length = Math.floor(Math.random() * 5) + 9; // 9–13
  let eik = '';
  for (let i = 0; i < length; i++) {
    eik += Math.floor(Math.random() * 10);
  }
  return eik;
}

function uniqueString(prefix) {
  return `${prefix}-${Date.now().toString().slice(0, 3)}`;
}

const eik = generateEIK();
const name = uniqueString('OrgName');
const fullName = uniqueString('Organization Name');
const shortname = uniqueString('Organization Name');
// const email = `user-${Date.now()}@example.com`;
const phone = `08${Math.floor(10 + Math.random() * 9)}`;
const address = uniqueString('Sofia, bul. Bulgaria');
const website = `https://site-${Date.now()}.com`;

await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(eik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await page.getByRole('button', { name: 'Тип организация * Изберете' }).click();
await page.getByTestId('menu-item-typeid-1').click();
await page.getByRole('textbox', { name: 'Пълно наименование *' }).fill(fullName);
await page.getByTestId('createOrganization-textInput-shortname').fill(shortname);
await page.getByTestId('createOrganization-textInput-address').fill(address);

await page.getByTestId('createOrganization-textInput-phonenumber').fill(phone);

await page.getByTestId('createOrganization-textInput-email').fill('тест.бг');

await page.getByTestId('createOrganization-textInput-website').fill(website);
await page.getByRole('button', { name: 'Статус на организацията * Изберете статус' }).click();
await page.getByTestId('menu-item-statusid-2').click();
await page.getByTestId('createOrganization-textInput-statusdescription').click();
await page.getByTestId('createOrganization-textInput-statusdescription').fill('актив');
await page.getByRole('button', { name: 'Създай' }).click();
await expect(page.getByText('Невалиден \'Имейл\'')).toBeVisible();
});



test.skip('TC-04: should Not Submit Without Organization Type', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
function generateEIK() {
  const length = Math.floor(Math.random() * 5) + 9; // 9–13
  let eik = '';
  for (let i = 0; i < length; i++) {
    eik += Math.floor(Math.random() * 10);
  }
  return eik;
}

function uniqueString(prefix) {
  return `${prefix}-${Date.now().toString().slice(0, 3)}`;
}

const eik = generateEIK();
const name = uniqueString('OrgName');
const fullName = uniqueString('Organization Name');
const shortname = uniqueString('Organization Name');
const email = `user-${Date.now()}@example.com`;
const phone = `08${Math.floor(10 + Math.random() * 9)}`;
const address = uniqueString('Sofia, bul. Bulgaria');
const website = `https://site-${Date.now()}.com`;

await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(eik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();

await page.getByRole('textbox', { name: 'Пълно наименование *' }).fill(fullName);
await page.getByTestId('createOrganization-textInput-shortname').fill(shortname);
await page.getByTestId('createOrganization-textInput-address').fill(address);

await page.getByTestId('createOrganization-textInput-phonenumber').fill(phone);

await page.getByTestId('createOrganization-textInput-email').fill(email);

await page.getByTestId('createOrganization-textInput-website').fill(website);
await page.getByTestId('createOrganization-textInput-statusdescription').click();
await page.getByTestId('createOrganization-textInput-statusdescription').fill('актив');
await page.getByRole('button', { name: 'Създай' }).click();
await expect(page.getByText('Моля, попълнете задължителните полета')).toBeVisible();
});




test.skip('TC-05: Should validate EIK length', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill('123');
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await expect(page.getByText('Дължина между 9 и 13 символа')).toBeVisible();
});


test.skip('TC-0: shouldShowErrorWhenEIKAlreadyExists', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();

const existingEIK = '000111222';

await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(existingEIK);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();

await expect(page.getByText('Въведеният ЕИК е зает')).toBeVisible();
});



test.skip('TC-07: should Accept Valid Coordinates', async ({ page }) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
function generateEIK() {
  const length = Math.floor(Math.random() * 5) + 9; // 9–13
  let eik = '';
  for (let i = 0; i < length; i++) {
    eik += Math.floor(Math.random() * 10);
  }
  return eik;
}

function uniqueString(prefix) {
  return `${prefix}-${Date.now().toString().slice(0, 3)}`;
}

const eik = generateEIK();
const name = uniqueString('OrgName');
const fullName = uniqueString('Organization Name');
const shortname = uniqueString('Organization Name');
const email = `user-${Date.now()}@example.com`;
const phone = `08${Math.floor(10 + Math.random() * 9)}`;
const address = uniqueString('Sofia, bul. Bulgaria');
const website = `https://site-${Date.now()}.com`;

await page.getByRole('spinbutton', { name: 'ЕИК на организацията *' }).fill(eik);
await page.getByRole('button', { name: 'Проверка за наличие на въведеният ЕИК' }).click();
await page.getByRole('button', { name: 'Тип организация * Изберете' }).click();
await page.getByTestId('menu-item-typeid-1').click();
await page.getByRole('textbox', { name: 'Пълно наименование *' }).fill(fullName);
await page.getByTestId('createOrganization-textInput-shortname').fill(shortname);
await page.getByTestId('createOrganization-textInput-address').fill(address);

await page.getByTestId('createOrganization-textInput-phonenumber').fill(phone);

await page.getByTestId('createOrganization-textInput-email').fill(email);

await page.getByTestId('createOrganization-textInput-website').fill(website);
await page.getByRole('button', { name: 'Статус на организацията * Изберете статус' }).click();
await page.getByTestId('menu-item-statusid-2').click();
await page.getByTestId('createOrganization-textInput-statusdescription').click();
await page.getByTestId('createOrganization-textInput-statusdescription').fill('актив');
await page.getByRole('button', { name: 'Създай' }).click();
// await page.getByText('Успешно създадена организация!').toBeVisible();
await expect(page.getByText('Няма идентифицирани обекти')).toBeVisible();

await page.getByText('ПО КООРДИНАТИ').click();
await page.getByPlaceholder('Ширина').fill('42.6977');
await page.getByPlaceholder('Дължина').fill('23.3219');
await expect(page.getByPlaceholder('Ширина')).toHaveValue('42.6977');
});
});

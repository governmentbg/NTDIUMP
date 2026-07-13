import { test, expect } from "@playwright/test";
import { URL } from "../utils/constants";
import { NAVIGATE_TO_EXPORT, WAITING_TO_EXPORT } from "../utils/common";


test.describe("Export", () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await URL(page);
// const EXPORT_TIMEOUT = 30000;
});

  
test("TC-01: Export", async ({ page }) => {
// Навигация
await NAVIGATE_TO_EXPORT (page);
const title = 'Test1';
const titleInput = page.getByRole('textbox', { name: 'Заглавие' });
await titleInput.fill(title);

// Стартирай експорт
await page.getByRole('button', { name: 'Експорт. Експортираните файлове ще се покажат по -долу' }).click();
// await WAITING_TO_EXPORT (page);
// Изчакай loader-а да изчезне
const loader = page.locator('text=Моля, изчакайте. Резултатът се генерира');
await loader.waitFor({ state: 'detached', timeout: 20000 }); // чака докато loader-а изчезне

// Проверка, че линкът за сваляне се появява
const exportedLink = page.getByRole('link', { name: `${title}.pdf` });
await expect(exportedLink).toBeVisible({ timeout: 10000 }); // линкът трябва да е видим

// Опционално: клик за сваляне
await exportedLink.click();

// Проверка на съдържанието на линка
const linkText = await exportedLink.textContent();
expect(linkText).toContain(title);
});



test("TC-01: Export only map", async ({ page }) => {
// Навигация
await page.getByRole('button', { name: 'Карта' }).click();
await page.getByRole('button', { name: 'Показване' }).first().click();
await page.getByRole('tab', { name: 'Експорт' }).click();
await page.getByRole('tab', { name: 'Само карта' }).click();
// await page.getByRole('textbox', { name: 'Име на файл' }).click();
const title = 'Test1';
const titleInput = page.getByRole('textbox', { name: 'Име на файл' });
await titleInput.fill(title);
await page.getByRole('button', { name: 'Експорт. Експортираните файлове ще се покажат по -долу' }).click();

// Изчакай loader-а да изчезне
const loader = page.locator('text=Моля, изчакайте. Резултатът се генерира');
await loader.waitFor({ state: 'detached', timeout: 30000 }); // чака докато loader-а изчезне

// Проверка, че линкът за сваляне се появява
const exportedLink = page.getByRole('link', { name: `${Test1}.pdf` });
await expect(exportedLink).toBeVisible({ timeout: 10000 }); // линкът трябва да е видим

// Опционално: клик за сваляне
await exportedLink.click();

// Проверка на съдържанието на линка
const linkText = await exportedLink.textContent();
expect(linkText).toContain(Test1);
});

});

// import { test, expect } from "@playwright/test";
// import { URL } from "../utils/constants";

// const EXPORT_TIMEOUT = 30000;
// const FILE_NAME = "Test1";

// async function navigateToExport(page) {
//   await page.getByRole("button", { name: "Карта" }).click();

//   await page
//     .getByRole("button", { name: "Показване" })
//     .first()
//     .click();

//   await page.getByRole("tab", { name: "Експорт" }).click();
// }

// async function waitForExport(page) {
//   const loader = page.locator(
//     "text=Моля, изчакайте. Резултатът се генерира"
//   );

//   await loader.waitFor({
//     state: "detached",
//     timeout: EXPORT_TIMEOUT,
//   });
// }

// async function verifyExportedFile(page, fileName) {
//   const exportedLink = page.getByRole("link", {
//     name: `${fileName}.pdf`,
//   });

//   await expect(exportedLink).toBeVisible({
//     timeout: 10000,
//   });

//   await expect(exportedLink).toContainText(fileName);

//   return exportedLink;
// }

// test.describe("Export", () => {
//   test.beforeEach(async ({ page }) => {
//     await URL(page);
//   });

//   test("TC-01: Export", async ({ page }) => {
//     await navigateToExport(page);

//     // Заглавие
//     await page
//       .getByRole("textbox", {
//         name: "Заглавие",
//       })
//       .fill(FILE_NAME);

//     // Експорт
//     await page
//       .getByRole("button", {
//         name: /Експорт/,
//       })
//       .click();

//     // Изчакване
//     await waitForExport(page);

//     // Проверка
//     const exportedLink = await verifyExportedFile(
//       page,
//       FILE_NAME
//     );

//     // Download
//     await exportedLink.click();
//   });

//   test("TC-02: Export only map", async ({ page }) => {
//     await navigateToExport(page);

//     // Само карта
//     await page
//       .getByRole("tab", {
//         name: "Само карта",
//       })
//       .click();

//     // Име на файл
//     await page
//       .getByRole("textbox", {
//         name: "Име на файл",
//       })
//       .fill(FILE_NAME);

//     // Експорт
//     await page
//       .getByRole("button", {
//         name: /Експорт/,
//       })
//       .click();

//     // Изчакване
//     await waitForExport(page);

//     // Проверка
//     const exportedLink = await verifyExportedFile(
//       page,
//       FILE_NAME
//     );

//     // Download
//     await exportedLink.click();
//   });
// });
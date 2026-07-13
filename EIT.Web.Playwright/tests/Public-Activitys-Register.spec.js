import { test, expect } from "@playwright/test";
import { URL } from "../utils/constants";
import { user12 } from "../utils/constants";
import { drawOnCanvas, assertDateFromRequest } from "../utils/common";
import { ACTIVITY_REGISTER } from "../utils/common";

test.describe("PublicActivityRegister", () => {
test.beforeEach(async ({ page }) => {
await new Promise(res => setTimeout(res, 2000));
await URL(page);
await ACTIVITY_REGISTER (page);
  });



  test("TC-01: Register_AT_SearchByOrganization", async ({ page }) => {
   await page.getByRole("combobox", { name: "Организация" }).click();
   await page.getByRole("combobox", { name: "Организация" }).fill("РИТЪМ-ФМ");
   await page.waitForTimeout(2000);
   await page.getByRole("option", { name: "РИТЪМ-ФМ - МАРТИН ЧИКОВ ЕТ" }).click();
   await page.getByRole("button", { name: "Филтриране", exact: true }).click();
   await page.waitForTimeout(200);
   await expect(page.getByRole("rowgroup")).toContainText("РИТЪМ-ФМ - МАРТИН ЧИКОВ ЕТ");
  });


  test("TC-02: Register_AT_SearchByKeyWords", async ({ page }) => { //Регистър на дейностите -търсене по ключови думи
    await page.getByRole("textbox", { name: "Ключови думи" }).click();
    await page.getByRole("textbox", { name: "Ключови думи" }).fill("тест");
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();
    await expect(page.getByRole("rowgroup")).toContainText("тест");
  });



  test("TC-03: Register_AT_SearchByDataFrom", async ({ page }) => { //Регистър на дейностите -търсене по "Дата от"
  await page.locator("div").filter({ hasText: /^Дата от$/ }).getByLabel("Choose date").click();
    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("декември 2025")
    ) {
      await page.getByRole("button", { name: "Previous month" }).click();
    }

    await page
      .getByRole("gridcell", { name: "1", exact: true })
      .first()
      .click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.activityenddateFrom).toEqual(1764540000000);
  });




  test("TC-04: Register_AT_SearchByDataTo", async ({ page }) => { //Регистър на дейностите -търсене по "Дата от"
    await page.locator("div").filter({ hasText: /^до$/ }).getByLabel("Choose date").click();
    while (
      !(
        await page.locator("div.MuiPickersCalendarHeader-label").textContent()
      )?.includes("декември 2025")
    ) {
      await page.getByRole("button", { name: "Previous month" }).click();
    }

    await page.getByRole("gridcell", { name: "1", exact: true }).first().click();
    await page.waitForTimeout(2000);
    
    let requestData, responseData

    page.on('request', (request) => {
      if (request.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount')) {

        requestData = request.postDataJSON();
      }
    });

    page.on('response', async (response) => {
      if (response.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount')) {

        responseData = await response.json();
        expect(responseData).toBeGreaterThan(0);
      }
    });
    await page.getByRole("button", { name: "Филтриране", exact: true }).click();

    expect(requestData.activityenddateTo).toEqual(1764540000000);
  });



  test("TC-05: Register_AT_ButtonsVisability", async ({ page }) => { //Регистър на дейностите - Проверка видимостта на бутони от АТ
    await expect(page.getByRole("button", { name: "Затвори" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Търсене чрез полигон" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Търсене чрез правоъгълник" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Експорт CSV" })).toBeVisible(),
    await expect(page.getByRole("button", { name: "Експорт в Excel" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Зареди от картата" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Опресни" })).toBeVisible();
  });



  test("TC-06: Register_AT_SearchByRectangle", async ({ page }) => { //Регистър на дейностите - Тест на бутон "Търсене чрез правоъгълник"
    await expect(page.getByRole("button", { name: "Затвори" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Търсене чрез правоъгълник" }),
    ).toBeVisible();
    const canvas = page.locator("canvas");
    await canvas.waitFor();
    const box = await canvas.boundingBox();
    if (!box) throw new Error("Canvas boundingBox is null");
    // Начална точка: 80% от ширината (десен край), средата по височина
    const startX = box.x + box.width * 0.6;
    const startY = box.y + box.height * 0.3;
    // Крайна точка: чертаем правоъгълник с ширина 250px и височина 150px
    const endX = startX - 250;
    const endY = startY + 150;
    // Плавен drag за canvas
    await page.mouse.move(startX, startY);
    await page.mouse.down({ button: "left" });
    await page.mouse.move(endX, endY, { steps: 15 });
    await page.mouse.up();
  });



  test("TC-07: Register_AT_Search by poly", async ({ page }) => { //Регистър на дейностите - Тест на бутон "Търсене чрез полигон"
    await page.getByRole("button", { name: "Търсене чрез полигон" }).click({ delay: 1000 });
    await page.waitForTimeout(2000);
    await page.getByRole("button", { name: "Търсене чрез полигон" }).click();
    const { end, total } = await drawOnCanvas(page);
    expect(end).toBeGreaterThan(5);
    expect(total).toBeLessThan(100);
  });
});

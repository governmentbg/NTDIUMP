import { expect } from "@playwright/test";


export const OPEN_ACTIVITY_REGISTER = async (page) => {
const button = page.getByRole("button", { name: "Регистри" });
await expect(button).toBeVisible();
await button.click();
await page.waitForTimeout(3000);
await page.click('text=Регистър на дейностите', { force: true });
await page.waitForTimeout(3000);
}



export const DATE_DECEMBER = async (page) => {
await page.locator("div").filter({ hasText: /^Дата от$/ }).getByLabel("Choose date").click();
while (!(
await page.locator("div.MuiPickersCalendarHeader-label").textContent())?.includes("декември 2025")) {
await page.getByRole("button", { name: "Previous month" }).click();}
await page.getByRole("gridcell", { name: "1", exact: true }).first().click();
await page.waitForTimeout(2000);
}



export const DATE_TO_APRIL = async (page) => {
await page.locator('div').filter({ hasText: /^до$/ }).getByLabel('Choose date').click();
while (!(await page.locator("div.MuiPickersCalendarHeader-label").textContent())?.includes("април 2026")) {
await page.getByRole("button", { name: "Previous month" }).click();}
await page.getByRole("gridcell", { name: "10", exact: true }).first().click();
await page.waitForTimeout(2000);
}


export const PLANED_DATE_NEW_ACTIVITY = async (page) => {
await page.getByRole('button', { name: 'Choose date' }).nth(2).click();
while (!(await page.locator("div.MuiPickersCalendarHeader-label").textContent())?.includes("април 2026")) {
await page.getByRole("button", { name: "Previous month" }).click();}
await page.getByRole("gridcell", { name: "30", exact: true }).first().click();
await page.waitForTimeout(2000);
}



export const RETANGLE_BUTTON = async (page) => {
const canvas = page.locator("canvas");
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const startX = box.x + box.width * 0.6;
const startY = box.y + box.height * 0.3;
const endX = startX - 250;
const endY = startY + 150;
await page.mouse.move(startX, startY);
await page.mouse.down({ button: "left" });
await page.mouse.move(endX, endY, { steps: 15 });
await page.mouse.up();
}


export const PLANED_DATE_FROM_CHEKING = async(page) => {
const [request, response] = await Promise.all([
page.waitForRequest(req =>
req.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount') && req.method() === 'POST'),
page.waitForResponse(res =>
res.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount') &&res.status() === 200),
page.getByRole('button', { name: 'Филтриране',exact: true}).click()]);
return { request, response };
};



export const PLANED_DATE_TO_CHEKING = async (page) => {
const [request, response] = await Promise.all([
page.waitForRequest(req =>
req.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount') && req.method() === 'POST'),
page.waitForResponse(res =>
res.url().includes('/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount') &&res.status() === 200),
page.getByRole('button', { name: 'Филтриране',exact: true}).click()]);
return { request, response };
};


// export const PLANED_DATE_TO_CHEKING = async(page) =>{
// const [request, response] = await Promise.all([
// page.waitForRequest(req =>
// req.url().includes(
//       '/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount'
//     )
//   ),

//   page.waitForResponse(res =>
//     res.url().includes(
//       '/EsriBg.MTC.EIT.Public.API/api/PlannedActivity/PublicCount'
//     )
//   ),

//   page.getByRole('button', {
//     name: 'Филтриране',
//     exact: true
//   }).click()

//   ]);

//   return { request, response };
// };



export const RANDOM_ACTIVITY_NAME = async(page) =>{
const randomValue =
`${Math.floor(Math.random()*10)}${Math.floor(Math.random()*10)}${String.fromCharCode(97 + Math.floor(Math.random()*26))}`;
await page.getByTestId('textInput-externalidentifier').fill(randomValue);
}



export const DRAW_ON_CANVAS = async (page) => {
  const canvas = page.locator("canvas");
  await canvas.waitFor();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas boundingBox is null");

  const { startX, startY, endX, endY } = createStartndEndPoints(box);

  await drawingWithMouse(page, startX, startY);

  await page.waitForSelector("span.eit-tabs-item-text");

  const text = await page.locator("#nav-tabpanel-register5").innerText();
  const match = text.match(/(\d+)\s*[-–]\s*(\d+)\s*от\s*(\d+)/i);
  expect(match).not.toBeNull();

  // Extract the numbers
  const start = Number(match[1]);
  const end = Number(match[2]);
  const total = Number(match[3]);

  return { end, total };
};


export const POLY = async (page) => {
const canvas = page.locator('canvas');
await expect(canvas).toBeVisible();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const startX = box.x + box.width * 2.0;
const startY = box.y + box.height * 2.0;
const points = [
  { x: startX, y: startY },
  { x: startX + 5, y: startY },
  { x: startX + 5, y: startY + 250 },
  { x: startX, y: startY + 250},
];
for (const p of points) {
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
}
await page.mouse.dblclick(points[0].x, points[0].y);
}
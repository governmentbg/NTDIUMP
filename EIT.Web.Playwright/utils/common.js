import { expect } from "@playwright/test";

export const drawOnCanvas = async (page) => {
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


const createStartndEndPoints = (box) => {
  // Start point: 60% from thw width (right end), middle of the height
  const startX = box.x + box.width * 0.45;
  const startY = box.y + box.height * 0.3;

  const endX = startX - 150;
  const endY = startY + 100;

  return { startX, startY, endX, endY };
};

const drawingWithMouse = async (page, startX, startY) => {
  await page.mouse.click(startX, startY);
  await page.mouse.move(startX + 80, startY);
  await page.mouse.click(startX + 80, startY);
  await page.mouse.move(startX + 80, startY + 100);
  await page.mouse.dblclick(startX + 80, startY + 100);
  await page.waitForTimeout(2000);
};


//Organizations
const openCreateOrganization = async (page) => {
await page.getByRole('button', { name: 'Потребители' }).click();
await page.getByText('Създаване на организация').click();
};

const generateEIK = () => {
const length = Math.floor(Math.random() * 5) + 9; // 9–13 цифриreturn Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
};

const uniqueString = (prefix) => {
return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};












//Register of announcements
export const REGISTER_OF_ANNOUNCEMENTS = async (page) => {
const button = page.getByRole("button", { name: "Регистри" });
await expect(button).toBeVisible();
await button.click();
await page.waitForTimeout(3000);
await page.click('text=Регистър на обявленията', { force: true });
await page.waitForTimeout(3000);
}



//Register of deployed and upgradetd ECM
export const REGISTER_OF_DEPLOYED_AND_UPGRADED_ESM = async (page) => {
const button = page.getByRole("button", { name: "Регистри" });
await expect(button).toBeVisible();
await button.click();
await page.waitForTimeout(2000);
await page.click('text=Регистър на разположените и подобрени ЕСМ', { force: true });
await page.waitForTimeout(3000);
}


//Register of investment intentions
export const REGISTER_OF_INVESTMENT_INTENTIONS = async (page) => {
const button = page.getByRole("button", { name: "Регистри" });
await expect(button).toBeVisible();
await button.click();
await page.waitForTimeout(3000);
await page.click('text=Регистър на инвестиционни намерения', { force: true });
await page.waitForTimeout(3000);
}









export const POINT = async (page) => {
await page.getByRole('button', { name: 'Окръжност' }).click();
const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const startX = box.x + box.width * 0.2;
const startY = box.y + box.height * 0.5;
const endX = startX + 3;
const endY = startY + 3;
await page.mouse.move(startX, startY);
await page.mouse.down({ button: 'left' });
await page.mouse.move(endX, endY, { steps: 3 });
await page.mouse.up();
}


export const POLY = async (page) => {
await page.getByRole('button', { name: 'Полигон' }).click();
const canvas = page.locator('canvas');
await expect(canvas).toBeVisible();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const startX = box.x + box.width * 0.6;
const startY = box.y + box.height * 0.6;
const points = [
  { x: startX, y: startY },
  { x: startX + 5, y: startY },
  { x: startX + 5, y: startY + 5 },
  { x: startX, y: startY + 5 },
];
for (const p of points) {
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
}
await page.mouse.dblclick(points[0].x, points[0].y);
}


//Service 2
export const SERVICE_TWO_STEPS = async (page) => {
await page.getByRole('button', { name: 'Услуги' }).click();
await page.waitForTimeout(1000);
await page.locator('#demo-positioned-menu2').getByText('Съществуващи електронни съобщителни мрежи').click();
await page.waitForTimeout(3000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByRole('button', { name: 'Напред' }).click();
// await page.getByRole('checkbox').check();
await page.getByRole('checkbox').check();
await expect(page.locator('#nav-tabpanel-servicesTab')).toContainText('Оградете на картата район на интерес, за който искате да получите информация за съществуваща ЕСМ, както и информация за ограничения в достъпа, ако има такива, като използвате някой от следните инструменти:Заградената от вас площ е 0,00 кв. км.Желая да получа резултата с възможност за изтегляне на векторен файл в shp формат');
}




//Service 4
export const SERVICE_4 = async (page) => {
await page.getByRole('button', { name: 'Услуги' }).click();
await page.waitForTimeout(2000);
await page.getByText('Компетентни органи, правомощия и оператори').click();
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Напред' }).click();
await page.waitForTimeout(2000);
await page.getByRole('button', { name: 'Тип орган Всички' }).click();
}


//Export
export const NAVIGATE_TO_EXPORT = async (page) => {
  await page.getByRole("button", { name: "Карта" }).click();

  await page
    .getByRole("button", { name: "Показване" })
    .first()
    .click();

  await page.getByRole("tab", { name: "Експорт" }).click();
}

export const WAITING_TO_EXPORT = async (page) => {
  const loader = page.locator(
    "text=Моля, изчакайте. Резултатът се генерира"
  );

  await loader.waitFor({
    state: "detached",
    timeout: EXPORT_TIMEOUT,
  });
}

async function verifyExportedFile(page, fileName) {
  const exportedLink = page.getByRole("link", {
    name: `${fileName}.pdf`,
  });

  await expect(exportedLink).toBeVisible({
    timeout: 10000,
  });

  await expect(exportedLink).toContainText(fileName);

  return exportedLink;
}
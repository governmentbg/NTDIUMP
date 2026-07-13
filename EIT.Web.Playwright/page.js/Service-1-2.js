//Service 1

import { expect } from "@playwright/test";

export const SERVICE_ONE_STEPS = async (page) => {
await page.getByRole('button', { name: 'Услуги' }).click();
await page.waitForTimeout(1000);
await page.locator('#demo-positioned-menu2').getByText('Съществуваща физическа инфраструктура').click();
await page.waitForTimeout(3000);
await page.getByRole('button', { name: 'Напред' }).click();
await expect(page.locator('#nav-tabpanel-servicesTab')).toContainText('Автентикация/Вход');
await page.getByRole('button', { name: 'Напред' }).click();
await expect(page.locator('#nav-tabpanel-servicesTab')).toContainText('Заявление');
await page.getByRole('button', { name: 'Напред' }).click();
await page.getByText('Оградете на картата район на интерес, за който искате да получите информация за ').click();
// await expect(page.locator('#nav-tabpanel-servicesTab')).toContainText('Оградете на картата район на интерес, за който искате да получите информация за съществуваща ЕСМ, както и информация за ограничения в достъпа, ако има такива, като използвате някой от следните инструменти:Заградената от вас площ е 0,00 кв. км.Желая да получа резултата с възможност за изтегляне на векторен файл в shp формат');
await page.getByRole('checkbox').check();
}



export const RECTANGLE = async (page) => {
await page.getByRole('button', { name: 'Правоъгълник' }).click();
const canvas = page.locator('canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
if (!box) throw new Error("Canvas boundingBox is null");
const startX = box.x + box.width * 0.2;  
const startY = box.y + box.height * 0.5; 
const endX = startX + 8;  
const endY = startY + 8;  
await page.mouse.move(startX, startY);
await page.mouse.down(); 
await page.mouse.move(endX, endY, { steps: 3 });
await page.mouse.up();
}


export const SERVICE_ONE_CHEKING = async(page) => {
await page
  .locator('#nav-tabpanel-servicesTab')
  .getByText('Съществуваща физическа инфраструктура5')
  .click();

await expect.poll(
  async () => {
    return await page
      .locator('#nav-tabpanel-servicesTab')
      .getByRole('button', { name: 'Заяви нова услуга' })
      .isVisible();
  },
  {
    timeout: 120000,
    intervals: [1000, 2000, 5000]
  }
).toBe(true);
}


export const SERVICE_TWO_CHEKING = async(page) => {
await page
  .locator('#nav-tabpanel-servicesTab')
  .getByText('Съществуващи електронни съобщителни мрежи5')
  .click();

await expect.poll(
  async () => {
    return await page
      .locator('#nav-tabpanel-servicesTab')
      .getByRole('button', { name: 'Заяви нова услуга' })
      .isVisible();
  },
  {
    timeout: 130000,
    intervals: [1000, 2000, 5000]
  }
).toBe(true);
}

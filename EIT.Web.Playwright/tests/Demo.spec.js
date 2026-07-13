import { test, expect } from '@playwright/test';
import { LOGIN} from '../utils/constants';
import { user12 } from '../utils/constants';

  

test('locate object on canvas by checking pixels', async ({ page }) => {
 await LOGIN(page);
 await page.getByRole('button', { name: 'Карта' }).click();
  const canvas = page.locator('canvas');

  const box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas bounding box is null");

  // Примерни координати за пикселите на конкретен обект (например маркер)
  const x = box.x + box.width * 0.5;  // Централна част на canvas
  const y = box.y + box.height * 0.5;

  let pixel;
  try {
    pixel = await page.evaluate((x, y) => {
      const canvasElement = document.querySelector('canvas');
      const ctx = canvasElement.getContext('2d');
      const imageData = ctx.getImageData(x, y, 1, 1);  // Вземи пиксел на (x, y)
      return imageData.data;  // Връща масив с RGBA стойности на пиксела
    }, x, y);
  } catch (error) {
    console.error('Error getting image data: ', error);
    throw error;  // Хв
};
});



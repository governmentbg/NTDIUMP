import { Locator } from '@playwright/test';

export async function logCenter(mapCanvas: Locator) {
  const box = await mapCanvas.boundingBox();
  if (!box) return;

  const center = {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  };

  console.log('MAP CENTER (px):', center);
}
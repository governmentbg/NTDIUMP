import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { MapInteractions } from '../map/MapInteractions';

test.describe('Map functionality', () => {
    let mapPage: MapPage;
    let map: MapInteractions;
    
      test.beforeEach(async ({ page }) => {
        mapPage = new MapPage(page);
        map = new MapInteractions(page);
        await mapPage.openMap(OpenMapMode.URL);
      });

    test('Users can interact with map', async () => {
        await test.step('Map can zoom-im/zoom-out with buttons', async () => {
            await map.clickZoomIn();
            await map.clickZoomOut();
        })
    })
})
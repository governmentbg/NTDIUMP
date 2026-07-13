import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { MapInteractions } from '../map/MapInteractions';


test.describe('Visualize data on interactive map', () => {
    let mapPage: MapPage;
    let map: MapInteractions;
    
      test.beforeEach(async ({ page }) => {
        mapPage = new MapPage(page);
        map = new MapInteractions(page);
        await mapPage.openMap(OpenMapMode.URL);
      });

    test('Users can interact with map', async () => {
        await test.step('Map can zoom-im/zoom-out with mouse wheel', async () => {
            await map.wheelZoomIn();
            await map.wheelZoomOut();
        })

        await test.step('Click left mouse button and drag to desired destination', async () => {
            await map.dragMap(100, 100);

        })

        await test.step('User can change basemap', async () => {
            await map.changeBasemap();
        })
    })
})
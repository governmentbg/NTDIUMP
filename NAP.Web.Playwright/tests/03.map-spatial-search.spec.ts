import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { PopupResultType } from '../popups/PopupValidator';
import { MapInteractions } from '../map/MapInteractions';
import { PopupKind } from '../popups/PopupManager';

test.describe('Spatial Search', () => {
  let mapPage: MapPage;
  let searchPage: SearchPage;
  let map: MapInteractions;

  test.beforeEach(async ({ page }) => {
    mapPage = new MapPage(page);
    searchPage = new SearchPage(page);
    map = new MapInteractions(page);

    await mapPage.openMap(OpenMapMode.URL);
    await page.waitForLoadState('networkidle');
  });

  test('User can select area and get objects inside it', async ({ page }) => {

    await test.step('Search settlement', async () => {
      await searchPage.selectSearchOptionAndVerify('Settlements');
      await searchPage.search('София');
      await searchPage.expectAutocompleteSuggestions();
    });

    await test.step('Select settlement and verify map reposition', async () => {
      await searchPage.selectFirstResult();
      await searchPage.expectPopup(PopupKind.Search);
      await map.waitForMapDone();
    });

    await test.step('Enable all layers', async () => {
      await map.ensureTransportLayerEnabled();
      await map.ensureEventsLayerEnabled();
      await map.ensureRoadsideObjectsLayerEnabled();
      await map.ensureApiLayerEnabled();
      await map.ensureRailwayInfrastructureLayerEnabled();
      await map.waitForMapDone();
    });

    await test.step('Enable select from map', async () => {
      await map.enableSelectFromMap();
      await map.waitForMapDone();
    });

    await test.step('Draw area on map', async () => {
      await map.dragMap(250, 250);
      await map.waitForMapDone(); 
      await page.waitForTimeout(2000);
    });

    await test.step('Verify and validate spatial selection results', async () => {
      await searchPage.expectAndValidatePopup(PopupResultType.AnyFeature, PopupKind.MapFeature);
    });
  });
});
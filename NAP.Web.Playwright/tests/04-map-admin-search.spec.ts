import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { PopupResultType } from '../popups/PopupValidator';
import { PopupKind } from '../popups/PopupManager';

test.describe('Administrate Search', () => {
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

  test('User can search settlement and map centers correctly', async () => {

    await test.step('Select Settlements', async () => {
      await searchPage.selectSearchOptionAndVerify('Settlements');
    });

    await test.step('Search settlement', async () => {
      await searchPage.search('София');
      await searchPage.expectAutocompleteSuggestions();
    });

    await test.step('Select settlement and verify map reposition', async () => {
      await searchPage.selectFirstResult();
      await map.waitForMapDone();
    });

    await test.step('Verify popup', async () => {
      await searchPage.expectAndValidatePopup(PopupResultType.Settlement, PopupKind.Search);
    });
  });
});
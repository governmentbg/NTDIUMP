import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { PopupResultType } from '../popups/PopupValidator';
import { PopupKind } from '../popups/PopupManager';

test.describe('Attribute Search', () => {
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

  async function searchAndValidate(
    option: Parameters<typeof searchPage.selectSearchOptionAndVerify>[0],
    query: string,
    type: PopupResultType
  ) {
    await searchPage.selectSearchOptionAndVerify(option);
    await searchPage.search(query);
    await searchPage.expectAutocompleteSuggestions();
    await searchPage.selectFirstResult();
    await searchPage.expectAndValidatePopup(type, PopupKind.Search);
    await map.waitForMapDone();
  }

  test('Search bus stop', async () => {
    await searchAndValidate('Stops', 'Бул. Никола Вапцаров', PopupResultType.Stop);
  });

  test('Search line', async () => {
    await searchAndValidate('Lines', '88', PopupResultType.Line);
  });

  test('Search bus station', async () => {
    await searchAndValidate('BusStations', 'ЗАПАД', PopupResultType.BusStation);
  });

  test('Search train station', async () => {
    await searchAndValidate('TrainStations', 'София', PopupResultType.TrainStation);
  });
});
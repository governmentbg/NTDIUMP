import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { PopupKind } from '../popups/PopupManager';
import { PopupResultType } from '../popups/PopupValidator';
import { MapFeatureActions } from '../map/MapFeatureActions';


test.describe('Map Object Identification', () => {
  let mapPage: MapPage;
  let searchPage: SearchPage;
  let map: MapInteractions;
  let mapActions: MapFeatureActions;

  test.beforeEach(async ({ page}) => {
    mapPage = new MapPage(page);
    searchPage = new SearchPage(page);
    map = new MapInteractions(page);
    mapActions = new MapFeatureActions(map);

    await mapPage.openMap(OpenMapMode.URL);
    await page.waitForLoadState('networkidle');
  });

  test('User can identify stop from map', async ({ page }) => {
    
    await test.step('Search settlement', async () => {
      await searchPage.selectSearchOptionAndVerify('Settlements');
      await searchPage.search('София');
      await searchPage.expectAutocompleteSuggestions();
    });

    await test.step('Select settlement and verify map reposition', async () => {
      await searchPage.selectFirstResult();
      await map.waitForMapDone();
    });

    await test.step('Navigate to target Area', async () => {
      await searchPage.selectSearchOptionAndVerify('Stops');
      await searchPage.search('ЛЪВОВ МОСТ');
      await searchPage.selectFirstResult();
      await map.waitForMapDone();
    });

    await test.step('Ensure transport layer is enabled', async () => {
      await map.ensureTransportLayerEnabled();
      await map.waitForMapDone();
    });

    await test.step('Enable select from map', async () => {
      await map.enableSelectFromMap();
      await map.waitForMapDone();
    });

    await test.step('Click and validate popup', async () => {
      await mapActions.clickOnStopByName('ЛЪВОВ МОСТ');
      await map.waitForMapDone();
      await page.waitForTimeout(500);
      await searchPage.expectAndValidatePopup(PopupResultType.Stop, PopupKind.MapFeature);
    });
  });
})
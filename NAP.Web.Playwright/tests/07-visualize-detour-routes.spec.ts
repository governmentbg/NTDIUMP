import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { EventDetailsPopup, EventDetailsType } from '../popups/EventDetailsPopup';
import { PopupIndicator, PopupIndicatorHelper } from '../popups/PopupIndicator';
import { PopupResultType } from '../popups/PopupValidator';
import { PopupKind } from '../popups/PopupManager';
import { mockEventsLayer } from './helpers/mockArcgisEvents';

test.describe('Routes Visualization', () => {
  let mapPage: MapPage;
  let searchPage: SearchPage;
  let map: MapInteractions;
  let eventDetails: EventDetailsPopup;
  let popupIndicator: PopupIndicatorHelper;

  test.beforeEach(async ({ page }) => {
    // Intercept the events identify endpoint and return a guaranteed detour
    // feature. Must be registered BEFORE openMap().
    await mockEventsLayer(page, 'detour');

    mapPage = new MapPage(page);
    searchPage = new SearchPage(page);
    map = new MapInteractions(page);
    popupIndicator = new PopupIndicatorHelper(page);
    eventDetails = new EventDetailsPopup(page);

    await mapPage.openMap(OpenMapMode.UI);
  });

  test('User can open detour route and see regulation popup', async () => {

  await test.step('Map is opened', async () => {
    await map.waitForMapToBeReady();
  });

  await test.step('Enable Events layer', async () => {
    await map.ensureEventsLayerEnabled();
    await map.waitForMapDone();
  });

  await test.step('Click detour feature and confirm Event popup', async () => {
    // Mocked identify returns the detour fixture at the click position.
    // Search navigation is covered by tests 03/04/05; we skip it here because
    // the search auto-popup masks the popup we want to assert against.
    await map.clickOnMap();
    await searchPage.expectAndValidatePopup(PopupResultType.Event, PopupKind.MapFeature);
  });

    await test.step('Open event details popup', async () => {
      await popupIndicator.clickAndValidate(PopupIndicator.EventDetails);
      await eventDetails.waitForOpen();
    });

    await test.step('Validate detour content', async () => {
      await eventDetails.validateType(EventDetailsType.Detour);
      await eventDetails.validateTitle('Обход');
      await eventDetails.validateIcon();
    });
});
});

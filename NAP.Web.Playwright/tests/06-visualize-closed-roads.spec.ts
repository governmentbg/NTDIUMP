import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { PopupIndicator, PopupIndicatorHelper } from '../popups/PopupIndicator';
import { EventDetailsPopup, EventDetailsType } from '../popups/EventDetailsPopup';
import { PopupResultType } from '../popups/PopupValidator';
import { PopupKind } from '../popups/PopupManager';
import { mockEventsLayer } from './helpers/mockArcgisEvents';


test.describe('Events Layer - Closed Roads', () => {
  let mapPage: MapPage;
  let searchPage: SearchPage;
  let map: MapInteractions;
  let popupIndicator: PopupIndicatorHelper;
  let eventDetails: EventDetailsPopup;

  test.beforeEach(async ({ page }) => {
    // Intercept the events identify endpoint and return a guaranteed
    // closed-road feature. Must be registered BEFORE openMap().
    await mockEventsLayer(page, 'closed-road');

    mapPage = new MapPage(page);
    searchPage = new SearchPage(page);
    map = new MapInteractions(page);
    popupIndicator = new PopupIndicatorHelper(page);
    eventDetails = new EventDetailsPopup(page);

    await mapPage.openMap(OpenMapMode.UI);
    await page.waitForLoadState('networkidle');
  });

  test('User can visualize closed road sections and see popup', async () => {

    await test.step('Map is opened', async () => {
      await map.waitForMapToBeReady();
    });

    await test.step('Enable Events layer', async () => {
      await map.ensureEventsLayerEnabled();
      await map.waitForMapDone();
    });

    await test.step('Click closed road feature and confirm Event popup', async () => {
      // The mocked /identify handler echoes the click position back as the
      // feature geometry, so any in-canvas click produces our fixture popup.
      // We don't navigate to Sofia first — search navigation is covered by
      // tests 03/04/05, and the auto-popup it creates interferes with this
      // assertion. Tests 03/04/05 also cover the search→popup workflow.
      await map.clickOnMap();
      await searchPage.expectAndValidatePopup(PopupResultType.Event, PopupKind.MapFeature);
    });

    await test.step('Open event details popup', async () => {
      await popupIndicator.clickAndValidate(PopupIndicator.ClosedRoad);
      await eventDetails.waitForOpen();
    });

    await test.step('Validate closed road content', async () => {
      await eventDetails.validateType(EventDetailsType.ClosedRoad);
      await eventDetails.validateTitle('Дейности по изграждане');
      await eventDetails.validateIcon();
    });
  });
});

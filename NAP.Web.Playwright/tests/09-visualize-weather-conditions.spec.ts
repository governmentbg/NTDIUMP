import { test } from '@playwright/test';
import { MapPage, OpenMapMode } from '../pages/MapPage';
import { SearchPage } from '../pages/SearchPage';
import { MapInteractions } from '../map/MapInteractions';
import { PopupIndicator, PopupIndicatorHelper } from '../popups/PopupIndicator';
import { EventDetailsPopup, EventDetailsType } from '../popups/EventDetailsPopup';
import { PopupResultType } from '../popups/PopupValidator';
import { PopupKind } from '../popups/PopupManager';
import { mockEventsLayer } from './helpers/mockArcgisEvents';

test.describe('Events Layer - Weather Conditions', () => {
  let mapPage: MapPage;
  let searchPage: SearchPage;
  let map: MapInteractions;
  let popupIndicator: PopupIndicatorHelper;
  let eventDetails: EventDetailsPopup;

  test.beforeEach(async ({ page }) => {
    // Intercept the events identify endpoint and return a guaranteed
    // weather-measurement feature. Must be registered BEFORE openMap().
    await mockEventsLayer(page, 'weather');

    mapPage = new MapPage(page);
    searchPage = new SearchPage(page);
    map = new MapInteractions(page);
    popupIndicator = new PopupIndicatorHelper(page);
    eventDetails = new EventDetailsPopup(page);

    await mapPage.openMap(OpenMapMode.UI);
    await page.waitForLoadState('networkidle');
  });

  test('User can visualize weather conditions and see details popup', async () => {

    await test.step('Map is opened', async () => {
      await map.waitForMapToBeReady();
    });

    await test.step('Enable Events layer', async () => {
      await map.ensureEventsLayerEnabled();
      await map.waitForMapDone();
    });

    await test.step('Click on measurement point', async () => {
      // Mocked identify returns the weather fixture at the click position.
      await map.clickOnMap();
    });

    await test.step('Validate event popup appears', async () => {
      await searchPage.expectAndValidatePopup(PopupResultType.Event, PopupKind.MapFeature);
    });

    await test.step('Open weather conditions popup', async () => {
      await popupIndicator.clickAndValidate(PopupIndicator.WeatherConditions);
      await eventDetails.waitForOpen();
    });

    await test.step('Validate weather data content', async () => {
      await eventDetails.validateTitle('СЪБИТИЕ');
      await eventDetails.validateType(EventDetailsType.Weather);
      await eventDetails.validateWeatherContent();
    });
  });
});
# Event popup — two-step request flow

Captured 2026-05-11 from `test-results/09-…retry1/trace.zip`. Clicking on the map fires **two** network calls in sequence; both must be mocked to make the dialog deterministic.

## Step 1 — ArcGIS identify (gates whether a popup opens)

```
GET https://sipbg.gov.bg/arcgis/rest/services/NTD/NAP_D2_Event/MapServer/identify
    ?f=json
    &geometry={"x":<webMercatorX>,"y":<webMercatorY>}
    &geometryType=esriGeometryPoint
    &sr=102100
    &layers=all:2,1,0
    ... (tolerance, mapExtent, imageDisplay)
```

Response shape:

```jsonc
{
  "results": [
    {
      "layerId": 0,
      "layerName": "Събития",
      "displayFieldName": "objectid",
      "value": "<id-as-string>",
      "attributes": { "objectid": <id> /* + many fields the dialog ignores */ },
      "geometryType": "esriGeometryPoint",
      "geometry": { "x": <wmX>, "y": <wmY>, "spatialReference": { "wkid": 102100, "latestWkid": 3857 } }
    }
  ]
}
```

Empty case: `{ "results": [] }`.

The dialog **does not** read attribute values from this response — it only uses `objectid` to make the next call. So step 1's job is just "tell the app a feature exists at this click point."

## Step 2 — Next.js popups API (drives all dialog content)

```
GET https://<GIS_SERVER_HOST>/theoremus/portal/api/popups/events/{geometryType}/{objectid}?locale=bg
```

Examples: `…/Point/1?locale=bg`, `…/Polyline/42?locale=bg`.

Response is a structured Bulgarian-locale JSON with five optional publication sections and `hasXxx` boolean gates. The gates control which indicator buttons appear in the popup; the sections fill the dialog text once an indicator is clicked.

```jsonc
{
  "vmsMessage":             { /* … */ },   // hasVmsMessage
  "measurementSite":        { /* … */ },   // hasMeasurementSite — Weather
  "statusUpdate":           { /* … */ },   // hasStatusUpdate    — TrafficData
  "trafficRegulation":      { /* … */ },   // hasTrafficRegulation
  "situationPublication":   { /* … */ },   // hasSituationPublication — EventDetails / ClosedRoad
  "hasVmsMessage": true,
  "hasMeasurementSite": true,
  "hasStatusUpdate": true,
  "hasTrafficRegulation": true,
  "hasSituationPublication": true
}
```

Each section renders its own fields verbatim. For example `situationPublication.recordType` shows up in the dialog as the record-type heading; `measurementSite.measurement.weather.airTemperature` renders as "12.5 °C"; `trafficRegulation.speedLimitValue` renders as "60 km/h"; etc.

## Indicator → section mapping

| Test | Indicator clicked | Required gate | Section the dialog renders |
| ---- | ----------------- | ------------- | -------------------------- |
| 06   | `ClosedRoad`      | `hasSituationPublication: true` | `situationPublication` |
| 07   | `EventDetails`    | `hasSituationPublication: true` | `situationPublication` |
| 08   | `EventDetails`    | `hasSituationPublication: true` | `situationPublication` |
| 09   | `WeatherConditions` | `hasMeasurementSite: true` | `measurementSite.measurement.weather` |
| 10   | `TrafficRegulation` | `hasTrafficRegulation: true` | `trafficRegulation` |

`PopupIndicator.ClosedRoad` and `PopupIndicator.EventDetails` overlap (`/Situation/i` matches `SituationPublication` too), so tests 06/07/08 land on the same button — only the dialog text differs.

## Fixture authoring rules

- One JSON per test in `tests/fixtures/events/`. Files contain the **step 2** response, not step 1.
- Set unrelated `hasXxx` flags to `false` to suppress noise indicators.
- Put the exact phrase each test's `validateTitle(...)` expects somewhere in the relevant section — `recordType`, `recordSubtype`, or `comments[].value` are reliable carriers.
- Geometry isn't in step 2 — step 1's mock echoes the click coordinates back, so the popup anchors at the click position automatically.

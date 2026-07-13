import type { Page, Route } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Fixture names map 1:1 to JSON files in `tests/fixtures/events/`. Each file
 * is a popups-API response — the second call the app makes by `objectid`
 * after `identify` returns. THAT response is what actually fills the dialog
 * the tests assert against; the identify endpoint just gates whether a popup
 * opens at all.
 */
export type EventFixtureName =
  | 'closed-road'
  | 'detour'
  | 'accident'
  | 'weather'
  | 'traffic-regulation';

const FIXTURE_DIR = path.resolve(__dirname, '..', 'fixtures', 'events');

const fixtureCache = new Map<EventFixtureName, unknown>();

function loadFixture(name: EventFixtureName): unknown {
    const cached = fixtureCache.get(name);
    if (cached) return cached;
    const raw = fs.readFileSync(path.join(FIXTURE_DIR, `${name}.json`), 'utf8');
    const parsed = JSON.parse(raw);
    fixtureCache.set(name, parsed);
    return parsed;
}

/**
 * The app shows event popups in two steps:
 *   1. ArcGIS `MapServer/identify` returns features at the click point. We
 *      mock that with a minimal stub so a popup is guaranteed to open
 *      regardless of where the user clicks. The stub uses `objectid=1` so
 *      step 2 keys off a known id.
 *   2. The app calls its own Next.js route `/api/popups/events/{geom}/{id}`
 *      and renders THAT body in the dialog. We serve the named fixture there;
 *      that's what controls the visible text the assertions check.
 *
 * Call this in `beforeEach` BEFORE `mapPage.openMap(...)` — routes registered
 * after navigation can miss early in-flight requests.
 */
export async function mockEventsLayer(page: Page, fixture: EventFixtureName): Promise<void> {
    const popupFixture = loadFixture(fixture);

    // Step 1 — ArcGIS identify. Minimal feature: one result with objectid=1
    // and geometry echoed from the click position so the popup anchors there.
    await page.route(/\/NAP_D2_Event\/MapServer\/identify/i, async (route: Route) => {
        const url = new URL(route.request().url());
        const geomParam = url.searchParams.get('geometry');
        let x = 2596182, y = 5266071; // baseline Sofia coords
        if (geomParam) {
            try {
                const click = JSON.parse(geomParam) as { x: number; y: number };
                if (typeof click.x === 'number' && typeof click.y === 'number') {
                    x = click.x; y = click.y;
                }
            } catch { /* keep defaults */ }
        }
        const body = {
            results: [{
                layerId: 0,
                layerName: 'Събития',
                displayFieldName: 'objectid',
                value: '1',
                attributes: { objectid: 1 },
                geometryType: 'esriGeometryPoint',
                geometry: { x, y, spatialReference: { wkid: 102100, latestWkid: 3857 } },
            }],
        };
        await route.fulfill({
            status: 200,
            contentType: 'application/json; charset=UTF-8',
            body: JSON.stringify(body),
        });
    });

    // Step 2 — Next.js popups route. ObjectId is irrelevant for our fixture
    // (we always return the same response for the test type) so the regex
    // accepts any geometry type and any id.
    await page.route(/\/theoremus\/portal\/api\/popups\/events\/[^/]+\/\d+/i, async (route: Route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(popupFixture),
        });
    });
}

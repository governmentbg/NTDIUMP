import { Page, Locator, expect } from "@playwright/test";

type Layer = 'transport' | 'events' | 'roadside' | 'api' | 'railway';

export class MapInteractions {
    readonly page: Page;
    readonly mapCanvas: Locator;
    readonly zoomInActiveBtn: Locator;
    readonly zoomOutActiveBtn: Locator;
    readonly basemapActiveBtn: Locator;
    readonly transportActiveBtn: Locator;
    readonly eventsActiveBtn: Locator;
    readonly roadsideObjectsActiveBtn: Locator;
    readonly apiActiveBtn: Locator;
    readonly railwayInfrastructureActiveBtn: Locator;
    readonly selectFromMapActiveBtn: Locator;

    constructor(page: Page) {
        this.page = page;
        this.mapCanvas = page.locator('#mapDiv canvas');
        this.zoomInActiveBtn = page.getByRole('button', { name: /Приближаване/i});
        this.zoomOutActiveBtn = page.getByRole('button', { name: /Отдалечаване/i});
        this.basemapActiveBtn = page.locator('#basemapButton');
        this.transportActiveBtn = page.locator('calcite-action[icon="bus"]');
        this.eventsActiveBtn = page.locator('calcite-action[icon="flag"]');
        this.roadsideObjectsActiveBtn = page.locator ('calcite-action[icon="initiative"]');
        this.apiActiveBtn = page.locator('calcite-action[icon="car"]');
        this.railwayInfrastructureActiveBtn = page.locator('calcite-action[icon="fork-right"]');
        this.selectFromMapActiveBtn = page.locator('button:has(calcite-icon[icon="cursor-marquee"])');
    }
    

    async waitForMapToBeReady() {
        await this.mapCanvas.waitFor( { state: 'visible' });
        await this.mapCanvas.scrollIntoViewIfNeeded();
        await this.page.waitForLoadState('networkidle');
    }

    async waitForMapDone() {
        await this.mapCanvas.waitFor({ state: 'visible' });
        await this.page.waitForLoadState('networkidle');
        await this.page.waitForTimeout(300);
    }

    async enableLayer(layer: Layer) {
        await this.waitForMapToBeReady();

        const btn = this.getLayerButton(layer);
        await expect(btn).toBeVisible();

        const isActive = await btn.evaluate(el => el.hasAttribute('active'));

        if (!isActive) {
            await btn.click({ force: true });
            await this.waitForMapDone();
        }
    }

    private getLayerButton(layer: Layer): Locator {
        switch (layer) {
            case 'transport':
                return this.transportActiveBtn;
            case 'events':
                return this.eventsActiveBtn;
            case 'roadside':
                return this.roadsideObjectsActiveBtn;
            case 'api':
                return this.apiActiveBtn;
            case 'railway':
                return this.railwayInfrastructureActiveBtn;
        }
    }

    async ensureTransportLayerEnabled() {
        return this.enableLayer('transport');
    }

    async ensureEventsLayerEnabled() {
        return this.enableLayer('events');
    }

    async ensureRoadsideObjectsLayerEnabled() {
        return this.enableLayer('roadside');
    }

    async ensureApiLayerEnabled() {
        return this.enableLayer('api');
    }

    async ensureRailwayInfrastructureLayerEnabled() {
        return this.enableLayer('railway');
    }

    async enableSelectFromMap() {
        await this.waitForMapToBeReady();

        const isActive = await this.selectFromMapActiveBtn.evaluate(el => el.hasAttribute('active'));

        if (!isActive) {
            await this.selectFromMapActiveBtn.click();
            await this.waitForMapDone();
        }
    }

    async clickZoomIn() {
        await this.waitForMapToBeReady();
        await this.zoomInActiveBtn.scrollIntoViewIfNeeded();
        await this.zoomInActiveBtn.click();
    }

    async wheelZoomIn() {
        await this.waitForMapToBeReady();
        await this.mapCanvas.hover();
        await this.page.mouse.wheel(0, -500);
    }

    async clickZoomOut() {
        await this.waitForMapToBeReady();
        await this.zoomOutActiveBtn.scrollIntoViewIfNeeded();
        await this.zoomOutActiveBtn.click();
    }

    async wheelZoomOut() {
        await this.waitForMapToBeReady();
        await this.mapCanvas.hover();
        await this.page.mouse.wheel(0, 500);
    }

    async clickOnMap(offsetX: number = 0, offsetY: number = 0) {
        await this.waitForMapToBeReady();
        await expect(this.mapCanvas).toBeVisible({ timeout: 5000 });
        const box = await this.mapCanvas.boundingBox();

        if (!box) {
            throw new Error('Map canvas not visible');
        }

        await this.mapCanvas.click({
            position: {
                x: box.width / 2 + offsetX,
                y: box.height / 2 + offsetY,
            },
            timeout: 10000,
        });
    }

    async dragMap(offsetX: number, offsetY: number) {
        await this.waitForMapToBeReady();
        const box = await this.mapCanvas.boundingBox();

        if (!box) {
            throw new Error('Error visualize map');
        }

        const startX = box.x + box.width / 2;
        const startY = box.y + box.height / 2;

        await this.page.mouse.move(startX, startY);
        await this.page.mouse.down();
        await this.page.mouse.move(startX + offsetX, startY + offsetY, { steps: 10 });
        await this.page.mouse.up();
        await this.waitForMapDone();
    }

    async changeBasemap() {
        await this.waitForMapToBeReady();
        await this.basemapActiveBtn.scrollIntoViewIfNeeded();
        await this.basemapActiveBtn.click();
    }
}
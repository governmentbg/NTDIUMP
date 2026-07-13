import { expect } from "@playwright/test";
import { MapInteractions } from "./MapInteractions";

export class MapFeatureActions {
    constructor(private map: MapInteractions) {}

    async clickOnStopByName(name: string) {
        const stop = this.map.page.locator(`text=${name}`).first();
        await expect(stop).toBeVisible({ timeout: 10000 });
        await stop.click();
    }
}

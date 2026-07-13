import { Page, Locator, expect } from '@playwright/test';

export enum PopupKind {
    Search = 'Search',
    MapFeature = 'MapFeature',
}

export class PopupManager {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    getSearchPopup(): Locator {
        return this.page.locator('calcite-flow-item');
    }

    getMapPopup(): Locator {
    return this.page.locator('.esri-popup:visible');
    }

    getPopups(kind: PopupKind): Locator {
        return this.resolve(kind);
    }

    async waitForPopup(kind: PopupKind = PopupKind.MapFeature) {
        const popup = this.resolve(kind).first();
        await expect(popup).toBeVisible({ timeout: 15000 });
        return popup.first();
    }

    async getPopupText(kind: PopupKind = PopupKind.MapFeature): Promise<string> {
        const popup = await this.waitForPopup(kind);

        // The popup container appears before its body content; allow up to 15s
        // for the per-feature popup body (rendered from /api/popups/events/...)
        // to populate. 7s was tight enough that one of 06/07/08 lost the race
        // on a typical parallel run.
        await expect(async () => {
            const text = (await popup.innerText()) ?? '';
            expect(text.trim().length).toBeGreaterThan(0);
        }).toPass({ timeout: 15000 });

        return (await popup.innerText()) ?? '';
    }

    resolve(kind: PopupKind): Locator {
        switch (kind) {
            case PopupKind.Search:
                return this.getSearchPopup();
            case PopupKind.MapFeature:
                return this.getMapPopup();
            default:
                throw new Error(`Unknown PopupKind: ${kind}`);
        }
    }

}
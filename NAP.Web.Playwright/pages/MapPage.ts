import { Page, Locator } from "@playwright/test";

export enum OpenMapMode {
    UI = 'ui',
    URL = 'url',
}

export class MapPage {
    private page: Page;
    private mapLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.mapLink = page.getByRole('navigation').getByRole('link', { name: /Интерактивна карта/i });
    }

    async openMap(mode: OpenMapMode = OpenMapMode.UI) {
        if (mode === 'url') {
            await this.page.goto('imap', { waitUntil: 'domcontentloaded'});
            return;
        }

        await this.page.goto('', { waitUntil: 'domcontentloaded' });
        await this.mapLink.waitFor({ state: 'visible' });
        await this.mapLink.click();
    }
}
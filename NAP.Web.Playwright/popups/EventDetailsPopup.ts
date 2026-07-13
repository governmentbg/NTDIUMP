import { expect, Locator, Page } from "@playwright/test";

export enum EventDetailsType {
    Accident = 'Accident',
    Detour = 'Detour',
    ClosedRoad = 'ClosedRoad',
    Weather = 'Weather',
    TrafficRegulation = 'TrafficRegulation',
}

export class EventDetailsPopup {
    readonly page: Page;
    readonly container: Locator;

    constructor(page: Page) {
        this.page = page;
        this.container = page.getByRole('dialog', { name: /събитие/i });
    }

    async waitForOpen() {
        await expect(this.container).toBeVisible({ timeout: 10000 });

        await expect(async () => {
            const text = (await this.container.textContent()) ?? '';
            expect(text.trim().length).toBeGreaterThan(0);
        }).toPass({ timeout: 5000 });
    }

    private async getText(): Promise<string> {
        await expect(this.container).toBeVisible({ timeout: 10000 });
        return (await this.container.innerText()) ?? '';
    }

    async validateType(type: EventDetailsType) {
        const text = (await this.getText()).toLowerCase();

        switch (type) {
            case EventDetailsType.Accident:
                expect(text).toMatch(/инцидент|произшествие|accident/i);
                break;
            case EventDetailsType.Detour:
                expect(text).toMatch(/обход|detour/i);
                break;
            case EventDetailsType.ClosedRoad:
                expect(text).toMatch(/затворен|затваряне|Дейности по изграждане|closed|closure/i);
                break;
            case EventDetailsType.Weather:
                expect(text).toMatch(/°c|mm\/h|km\/h|температура|дъжд|вятър/i);
                break;
            case EventDetailsType.TrafficRegulation:
                expect(text).toMatch(/ограничение|забрана|регулация|restriction|limit|prohibited/i);
                break;
        }
    }

    async validateTitle(title: string) {
        const titleLocator = this.container.locator(`text=${title}`);
        await expect(titleLocator.first()).toBeVisible({ timeout: 10000 });
    }

    async validateIcon() {
        const icon = this.container.locator('img[src*="situation"]');
        await expect(icon.first()).toBeVisible();
    }

    async validateWeatherContent() {
        const text = (await this.getText()).toLowerCase();
        const hasMeasurement = /°c/.test(text) || /km\/h/.test(text) || /mm\/h/.test(text);
        expect(hasMeasurement).toBeTruthy();
        expect(text).toMatch(/дата|измерване/);
    }

    async validateTrafficRegulationDetails() {
        const text = (await this.getText()).toLowerCase();
        expect(text).toMatch(/ограничение|limit/);

        const hasSpeed = /км\/ч|km\/h/.test(text);
        const hasRoad = /път|road|highway/.test(text);
        const hasValidity = /валидност|активно|active/.test(text);

        expect(hasSpeed || hasRoad || hasValidity).toBeTruthy();
    }
}
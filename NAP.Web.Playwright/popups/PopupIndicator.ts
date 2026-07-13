import { expect, Page } from "@playwright/test";

export enum PopupIndicator {
    EventDetails = 'EventDetails',
    ClosedRoad = 'ClosedRoad',
    RouteDetour = 'RouteDetour',
    RoadQuality = 'RoadQuality',
    TrafficRegulation = 'TrafficRegulation',
    WeatherConditions = 'WeatherConditions',
    TrafficData = 'TrafficData',
}

type IndicatorMatcher = {
    title?: RegExp;
    iconSrc?: RegExp;
    alt?: RegExp;
}

const indicatorMatchers: Record<PopupIndicator, IndicatorMatcher> = {
    [PopupIndicator.EventDetails]: {
        iconSrc: /situation\.svg/i,
        alt: /SituationPublication/i
    },
    [PopupIndicator.ClosedRoad]: {
        iconSrc: /situation\.svg/i,
        alt: /Situation/i
    },
    [PopupIndicator.RouteDetour]: {
        iconSrc: /detour\.svg/i,
    },
    [PopupIndicator.RoadQuality]: {
        iconSrc: /wms\.svg/i,
        alt: /VmsMessage/i,
    },
    [PopupIndicator.TrafficRegulation]: {
        iconSrc: /regulation\.svg/i,
        alt: /TrafficRegulation/i,
        title: /Статични пътни знаци и ограничения/i
    },
    [PopupIndicator.WeatherConditions]: {
        iconSrc: /measurement\.svg/i,
        alt: /MeasurementSite/i,
    },
    [PopupIndicator.TrafficData]: {
        iconSrc: /status\.svg/i,
        alt: /StatusUpdate/i,
    },
}

export class PopupIndicatorHelper {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    async clickAndValidate(indicator: PopupIndicator) {
        const matcher = indicatorMatchers[indicator];
        const buttons = this.page.locator('button:has(img)');
        await expect(buttons.first()).toBeVisible({ timeout: 10000 });

        // The popup renders in two stages — container first, then indicator
        // buttons. A single buttons.count() snapshot can win or lose that race
        // depending on per-test timing, so retry the whole search via toPass
        // until the right button actually exists.
        let foundButton: ReturnType<typeof buttons.nth> | null = null;
        let foundTitle: string | null = null;
        await expect(async () => {
            const count = await buttons.count();
            for (let i = 0; i < count; i++) {
                const button = buttons.nth(i);
                const img = button.locator('img');
                if (!(await img.isVisible().catch(() => false))) continue;
                const src = await img.getAttribute('src').catch(() => null);
                const alt = await img.getAttribute('alt').catch(() => null);
                const title = await button.getAttribute('title').catch(() => null);

                const matchTitle = matcher.title && title ? matcher.title.test(title) : false;
                const matchIcon = matcher.iconSrc && src ? matcher.iconSrc.test(src) : false;
                const matchAlt = matcher.alt && alt ? matcher.alt.test(alt) : false;

                if (matchTitle || matchIcon || matchAlt) {
                    foundButton = button;
                    foundTitle = title;
                    return;
                }
            }
            throw new Error(`Indicator ${indicator} not found yet`);
        }).toPass({ timeout: 10000 });

        if (matcher.title && foundTitle) {
            expect(foundTitle).toMatch(matcher.title);
        }
        await foundButton!.click();
    }
}
import { expect } from '@playwright/test';
import { PopupManager, PopupKind } from './PopupManager';

export enum PopupResultType {
    Stop = 'Stop',
    Line = 'Line',
    BusStation = 'BusStation',
    TrainStation = 'TrainStation',
    Settlement = 'Settlement',
    AnyFeature = 'AnyFeature',
    Event = 'Event',
    Parking = 'Parking',
    POI = 'Generic',
}

type PopupMatcher = {
    ariaLabel?: RegExp;
    dataLayer?: string;
    text?: RegExp;
}

const popupMatchers: Record<PopupResultType, PopupMatcher> = {
    [PopupResultType.Stop]: {
        ariaLabel: /СПИРКА/i,
        dataLayer: 'Stop',
        text: /спирка|stop|минути|трамвай|bus/i
    },
    [PopupResultType.Line]: {
        dataLayer: 'Line',
        ariaLabel: /ЛИНИЯ/i,
        text: /маршрут|line|route/i
    },
    [PopupResultType.BusStation]: {
        dataLayer: 'POI_Point',
        ariaLabel: /АВТОГАРА/i,
        text: /автогара|bus station/i
    },
    [PopupResultType.TrainStation]: {
        dataLayer: 'Station',
        ariaLabel: /ГАРА/i,
        text: /гара|station/i
    },
    [PopupResultType.Settlement]: {
        dataLayer: 'Settlement',
        ariaLabel: /НАСЕЛЕНО МЯСТО/i,
        text: /населено място|гр\.|с\./i
    },
    [PopupResultType.AnyFeature]: {},
    [PopupResultType.Event]: {
        ariaLabel: /СЪБИТИЕ/i,
        text: /събитие|event/i
    },
    [PopupResultType.Parking]: {
    text: /паркинг|parking/i,
    },
    [PopupResultType.POI]: {
        text: /.+/i,
    },
} as const;

export class PopupValidator {
    constructor(private popupManager: PopupManager) {}

    async expectPopup(kind: PopupKind) {
        return await this.popupManager.waitForPopup(kind);
    }

    async validatePopup(type: PopupResultType, kind: PopupKind) {
        const popup = await this.expectPopup(kind);
        const text = await this.popupManager.getPopupText(kind);
        const lowerText = text.toLowerCase();
        const matcher = popupMatchers[type];
        let validated = false;

        if (type === PopupResultType.AnyFeature) {
            const items = this.popupManager.getPopups(kind);
            const count = await items.count();

            expect(count).toBeGreaterThan(0);

            for (let i = 0; i < count; i++) {
                const text = (await items.nth(i).textContent()) ?? '';
                expect(text.trim().length).toBeGreaterThan(0);

                expect(text.toLowerCase()).toMatch(
                    /спирка|stop|минути|трамвай|bus|маршрутна|line|route|автогара|bus station|гара|railway station|населено място|паркинг|parking/i
                );
            }

            return;
        }

       if (matcher.ariaLabel || matcher.dataLayer) {
        try {
            await popup.waitFor({ state: 'visible', timeout: 3000 });

            if (matcher.ariaLabel) {
                const aria = await popup.getAttribute('aria-label');
                if (aria) {
                    expect(aria).toMatch(matcher.ariaLabel);
                    validated = true;
                }
            }

            if (matcher.dataLayer) {
                const layer = await popup.getAttribute('data-layer-title');
                if (layer) {
                    expect(layer).toContain(matcher.dataLayer);
                    validated = true;
                }
            }
        } catch (error) {}
    }

        if (!validated && matcher.text) {
            expect(lowerText).toMatch(matcher.text);
        }
        expect(text.trim().length).toBeGreaterThan(0);
    }
    
    async expectAndValidatePopup(type: PopupResultType, kind: PopupKind) {
        await this.expectPopup(kind);
        await this.validatePopup(type, kind);
    }
}
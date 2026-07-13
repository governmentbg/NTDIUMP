import { Page, Locator, expect } from '@playwright/test';
import { PopupIndicatorHelper } from '../popups/PopupIndicator';
import { PopupManager, PopupKind } from '../popups/PopupManager';
import { PopupResultType, PopupValidator } from '../popups/PopupValidator';

export const SearchOptions = {
    Stops: { label: 'Спирки', placeholder: 'Спирка' },
    Lines: { label: 'Линии', placeholder: 'Линия' },
    BusStations: { label: 'Автогари', placeholder: 'Автогара' },
    TrainStations: { label: 'ЖП гари', placeholder: 'ЖП гара' },
    Settlements: { label: 'Населени места', placeholder: 'Населено място' }
} as const;

export type SearchOption = keyof typeof SearchOptions;

export class SearchPage {
    readonly page: Page;
    readonly searchBox: Locator;
    readonly searchOptionButton: Locator;
    readonly indicator: PopupIndicatorHelper;
    readonly popupManager: PopupManager;
    readonly popupValidator: PopupValidator;

    constructor(page: Page) {
        this.page = page;
        this.searchBox = page.locator('input[aria-label="Търсене"]');
        this.searchOptionButton = page.locator('button[aria-label="Търсете във"]');
        this.indicator = new PopupIndicatorHelper(page);
        this.popupManager = new PopupManager(page);
        this.popupValidator = new PopupValidator(this.popupManager);
    }

    async openSearchOptions() {
        await this.searchOptionButton.waitFor({ state: 'visible'});
        await this.searchOptionButton.click();
    }

    async selectSearchOption(option: SearchOption) {
        await this.openSearchOptions();
        const label = SearchOptions[option].label;
        const optionLocator = this.page.locator('calcite-dropdown-item', { hasText: label});
        await optionLocator.waitFor({ state: 'visible'});
        await optionLocator.click();
    }

    async selectSearchOptionAndVerify(option: SearchOption) {
        await this.selectSearchOption(option);
        const placeholder = SearchOptions[option].placeholder;
        await expect(this.searchBox).toHaveAttribute('placeholder', new RegExp(`^${placeholder}`, 'i'));
    }

    async search(text: string) {
        await this.searchBox.fill('');
        await this.searchBox.pressSequentially(text, { delay: 50 });
    }

    async expectAutocompleteSuggestions() {
        const options = this.page.locator('calcite-autocomplete-item');
        // The NAP_Admin search backend can take up to ~15s on a slow VPN hop;
        // give it 30s headroom so transient backend slowness doesn't flake the test.
        await expect(options.first()).toBeVisible({ timeout: 30000 });
    }

    async selectFirstResult() {
        const options = this.page.locator('calcite-autocomplete-item');
        await expect(options.first()).toBeVisible({ timeout: 30000 });
        await options.first().click();
    }

    async expectPopup(kind: PopupKind) {
        return this.popupValidator.expectPopup(kind);
    }

    async validatePopup(type: PopupResultType, kind: PopupKind) {
        return this.popupValidator.validatePopup(type, kind);
    }

    async expectAndValidatePopup(type: PopupResultType, kind: PopupKind) {
        return this.popupValidator.expectAndValidatePopup(type, kind);
    }

    getResultLabel(text: string) {
        return this.page.locator(`text=${text}`);
    }

    getBusButton() {
        return this.page.getByRole('button', {name: /Bus/i});
    }
}
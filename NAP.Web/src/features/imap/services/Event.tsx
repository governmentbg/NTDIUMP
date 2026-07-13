"use client"

import { withBasePath } from "@/shared/utils";
import { setFailureMessage } from "./Common";
import { setPopupMountForKey } from "./PopupMount";
import { getPopupVisibleChangedReason } from "./PopupManager";

export async function createEventPopup(target: any, view: __esri.MapView | null, geometry: string, popupType: string, locale: string, failureMessage: string): Promise<HTMLElement> {
    const div = document.createElement("div");
    const eventsUrl = withBasePath(`/api/popups/events`);
    const graphic = target?.graphic;
    const eventId = target?.graphic?.attributes?.["objectid"];
    if (!graphic || !graphic?.attributes || !eventId || !geometry || !popupType) {
        setFailureMessage(div, failureMessage);
        return div;
    };

    const _url = `${eventsUrl}/${geometry}/${eventId}`;
    const url = new URL(_url, window.location.origin);

    if (locale === "en" || locale === "bg") {
        url.searchParams.set("locale", locale);
    };

    try {
        const response = await fetch(url);

        if (!view?.popup?.visible && getPopupVisibleChangedReason() === 'real-close') {
            return div;
        }

        if (!response.ok) {
            setFailureMessage(div, failureMessage);
            return div;
        };

        const data = await response.json();

        if (!view?.popup?.visible && getPopupVisibleChangedReason() === 'real-close') {
            return div;
        }

        const key = `${popupType}-${eventId}`;
        div.dataset.popupType = popupType;
        (div as any).__popupData = data;
        (div as any).__popupGraphic = graphic;
        setPopupMountForKey(key, div);
        return div;

    } catch (err) {
        console.error("Event popup fetch failed:", err);
        setFailureMessage(div, failureMessage);
        return div;
    }
};
"use client"

import { withBasePath } from "@/shared/utils";
import { setFailureMessage } from "./Common";
import { setPopupMountForKey } from "./PopupMount";
import { getPopupVisibleChangedReason } from "./PopupManager";

export async function createParkingPopup(target: any, view: __esri.MapView | null, popupType: string, locale: string, failureMessage: string): Promise<HTMLElement> {
    const div = document.createElement("div");
    const parkingsUrl = withBasePath(`/api/popups/parkinglots`);
    const graphic = target?.graphic;
    const parkingId = target?.graphic?.attributes?.["objectid"];
    if (!graphic || !graphic?.attributes || !parkingId || !popupType) {
        setFailureMessage(div, failureMessage);
        return div;
    };

    const _url = `${parkingsUrl}/${parkingId}`;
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

        const key = `${popupType}-${parkingId}`;
        div.dataset.popupType = popupType;
        (div as any).__popupData = data;
        (div as any).__popupGraphic = graphic;
        setPopupMountForKey(key, div);
        return div;

    } catch (err) {
        console.error("Parking popup fetch failed:", err);
        setFailureMessage(div, failureMessage);
        return div;
    }
};
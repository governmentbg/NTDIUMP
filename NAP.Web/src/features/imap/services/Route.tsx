"use client"

import { withBasePath } from "@/shared/utils";
import { setFailureMessage } from "./Common";
import { setPopupMountForKey } from "./PopupMount";
import { getPopupVisibleChangedReason } from "./PopupManager";

export async function createRoutePopup(target: any, view: __esri.MapView | null, popupType: string, locale: string, failureMessage: string): Promise<HTMLElement> {
    const div = document.createElement("div");
    const routesUrl = withBasePath(`/api/popups/routeschedule`);
    const graphic = target?.graphic;
    const routeId = target?.graphic?.attributes?.["objectid"];
    if (!graphic || !graphic?.attributes || !routeId || !popupType) {
        setFailureMessage(div, failureMessage);
        return div;
    };

    const url = new URL(routesUrl, window.location.origin);

    try {
        const response =  await fetch(url,{
            method:"POST",
            headers:{
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                objectId: routeId,
                locale: locale
            })
        });

        if (!view?.popup?.visible && getPopupVisibleChangedReason() === 'real-close') {
            return div;
        }

        if(!response.ok){
            setFailureMessage(div, failureMessage);
            return div;
        };
        const data = await response.json();

        if (!view?.popup?.visible && getPopupVisibleChangedReason() === 'real-close') {
            return div;
        }

        const key = `${popupType}-${routeId}`;
        div.dataset.popupType = popupType;
        (div as any).__popupData = data;
        (div as any).__popupGraphic= graphic;
        setPopupMountForKey(key, div);
        return div;

    } catch (err) {
        console.error("Route popup fetch failed:", err);
        setFailureMessage(div, failureMessage);
        return div;
    };
};
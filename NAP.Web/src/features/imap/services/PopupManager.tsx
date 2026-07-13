"use client";


import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { registerPopupMountChangeListener, clearPopupMounts, getPopupMountForKey } from "./PopupMount";
import { useMapContext, StopPopup, RoutePopup, LAYERS_TITLES, POPUPS, ParkingPopup, BikepathPopup, EventPopup, ParkingZonePopup, EnergyPopup } from "@/features/imap";

let visibleChangedReason: 'transient' | 'real-close' = 'transient';

export function getPopupVisibleChangedReason() {
    return visibleChangedReason;
}

export function PopupManager() {
    const { view, isReady } = useMapContext();
    const [selected, setSelected] = useState<__esri.Graphic | null>(null);
    const [_, setRender] = useState(0);

    useEffect(() => {
        registerPopupMountChangeListener(() => setRender((n) => n + 1));
        return () => registerPopupMountChangeListener(null);
    }, []);

    useEffect(() => {
        if (!view) return;

        let selectedWatch: __esri.WatchHandle | null = null;
        let visibleWatch: __esri.WatchHandle | null = null;

        (async () => {
            const { watch } = await import("@arcgis/core/core/reactiveUtils");

            const getSelectedFeature = () => view!.popup!.viewModel?.selectedFeature || null;
            setSelected(getSelectedFeature());

            selectedWatch = watch(
                () => getSelectedFeature(),
                (graphic) => {
                    setSelected(graphic ?? null);
                    if (!view!.popup!.visible && graphic !== null) {
                        visibleChangedReason = 'transient';
                    }
                }
            );

            visibleWatch = watch(
                () => view!.popup!.visible,
                (visible, previousVisible) => {
                    if (previousVisible && !visible) {
                        visibleChangedReason = 'real-close';
                        setSelected(null);
                        clearPopupMounts();
                    } else if (!previousVisible && visible) {
                        visibleChangedReason = 'transient';
                    }
                }
            );
        })();

        return () => {
            selectedWatch?.remove?.();
            visibleWatch?.remove?.();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [view]);

    if (!isReady || !view || !selected) return null;

    const getLayerTitle = () => {
        if (selected && selected?.layer && (selected.layer as __esri.Sublayer)?.parent?.title) {
            return (selected.layer as __esri.Sublayer)?.parent?.title as string;
        } else if (selected && (selected as any)?.sourceLayer && (selected as any)?.sourceLayer?.parent?.title) {
            return (selected as any)?.sourceLayer?.parent?.title;
        } else if (selected && (selected as any)?.sourceLayer && (selected as any)?.sourceLayer?.title) {
            return (selected as any)?.sourceLayer?.title;
        }
        return null;
    };

    const getlayerId = () => {
        if (selected && selected?.layer && typeof (selected.layer as __esri.Sublayer)?.id === "number") {
            return (selected.layer as __esri.Sublayer)?.id;
        } else if (selected && (selected as any)?.sourceLayer && typeof (selected as any)?.sourceLayer?.id === "number") {
            return (selected as any)?.sourceLayer?.id;
        } else if (selected && (selected as any)?.sourceLayer && typeof (selected as any)?.sourceLayer?.layerId === "number") {
            return (selected as any)?.sourceLayer?.layerId;
        }
        return null;
    };

    const layerId: number | null = getlayerId();
    const parentLayerTitle: string | null = getLayerTitle();

    let popupType: string | null = null;
    let mount: HTMLElement | null = null;

    const attributes = (selected as any).attributes ?? {};

    if ((parentLayerTitle === LAYERS_TITLES.Transport || parentLayerTitle === "Stop") && layerId === 0) {
        const key = `${POPUPS.Stop}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if ((parentLayerTitle === LAYERS_TITLES.Transport || parentLayerTitle === "Line") && layerId === 1) {
        const key = `${POPUPS.Route}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Roadside && layerId === 1) {
        const key = `${POPUPS.Parking}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Roadside && layerId === 0) {
        const key = `${POPUPS.Energy}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Roadside && layerId === 4) {
        const key = `${POPUPS.Bikepath}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Roadside && layerId === 9) {
        const key = `${POPUPS.ParkingZone}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Event && layerId === 0) {
        const key = `${POPUPS.EventPoint}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Event && layerId === 1) {
        const key = `${POPUPS.EventLine}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    } else if (parentLayerTitle === LAYERS_TITLES.Event && layerId === 2) {
        const key = `${POPUPS.EventPoly}-${attributes?.objectid}`;
        const m = getPopupMountForKey(key);
        if (m) {
            mount = m;
            popupType = m.dataset.popupType ?? null;
        }
    }

    if (!mount || !popupType) return null;

    let mountKey: string | null = null;

    switch (popupType) {
        case POPUPS.Stop: {
            const stopId = attributes.objectid;
            if (stopId == null) return null;
            mountKey = `${POPUPS.Stop}-${stopId}`;
            break;
        }

        case POPUPS.Route: {
            const routeId = attributes.objectid;
            if (routeId == null) return null;
            mountKey = `${POPUPS.Route}-${routeId}`;
            break;
        }

        case POPUPS.Parking: {
            const parkingId = attributes.objectid;
            if (parkingId == null) return null;
            mountKey = `${POPUPS.Parking}-${parkingId}`;
            break;
        }

        case POPUPS.Energy: {
            const energyId = attributes.objectid;
            if (energyId == null) return null;
            mountKey = `${POPUPS.Energy}-${energyId}`;
            break;
        }

        case POPUPS.Bikepath: {
            const bikepathId = attributes.objectid;
            if (bikepathId == null) return null;
            mountKey = `${POPUPS.Bikepath}-${bikepathId}`;
            break;
        }

        case POPUPS.ParkingZone: {
            const parkingZoneId = attributes.objectid;
            if (parkingZoneId == null) return null;
            mountKey = `${POPUPS.ParkingZone}-${parkingZoneId}`;
            break;
        }

        case POPUPS.EventPoint: {
            const eventPointId = attributes.objectid;
            if (eventPointId == null) return null;
            mountKey = `${POPUPS.EventPoint}-${eventPointId}`;
            break;
        }

        case POPUPS.EventLine: {
            const eventLineId = attributes.objectid;
            if (eventLineId == null) return null;
            mountKey = `${POPUPS.EventLine}-${eventLineId}`;
            break;
        }

        case POPUPS.EventPoly: {
            const eventPolyId = attributes.objectid;
            if (eventPolyId == null) return null;
            mountKey = `${POPUPS.EventPoly}-${eventPolyId}`;
            break;
        }

        default:
            return null;
    }

    mount = getPopupMountForKey(mountKey);
    if (!mount) return null;

    const data = (mount as any).__popupData;
    const graphic = (mount as any).__popupGraphic;

    if (!data || !graphic) {
        return null;
    }

    switch (popupType) {
        case POPUPS.Stop:
            return createPortal(
                <StopPopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.Route:
            return createPortal(
                <RoutePopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.Parking:
            return createPortal(
                <ParkingPopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.Energy:
            return createPortal(
                <EnergyPopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.Bikepath:
            return createPortal(
                <BikepathPopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.ParkingZone:
            return createPortal(
                <ParkingZonePopup data={data} graphic={graphic} view={view} />,
                mount
            );

        case POPUPS.EventPoint:
        case POPUPS.EventLine:
        case POPUPS.EventPoly:
            return createPortal(
                <EventPopup data={data} graphic={graphic} view={view} />,
                mount
            );

        default:
            return null;
    }
}
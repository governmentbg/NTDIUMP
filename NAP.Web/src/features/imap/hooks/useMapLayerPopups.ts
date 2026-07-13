"use client";


import { useEffect } from "react";
import {
    createStopPopup, createParkingPopup, createEnergyPopup,
    createRoutePopup, createBikepathPopup, createEventPopup,
    createParkingZonePopup, POPUPS, LAYERS_TITLES, EVENT_GEOMETRIES,
} from "@/features/imap";

type UseMapLayerPopupsProps = {
    viewRef: React.RefObject<__esri.MapView | null>;
    isReady: boolean;
    locale: string;
    t: any;
    failureMessage: string;
};

export function useMapLayerPopups({
    viewRef,
    isReady,
    locale,
    t,
    failureMessage,
}: UseMapLayerPopupsProps) {

    useEffect(() => {
        if (!isReady) return;

        const view = viewRef.current;
        if (!view) return;

        let destroyed = false;

        const setupLayers = async () => {
            if (destroyed || !viewRef.current) return;

            const view = viewRef.current;
            if (!view) return;

            const layers = view.map!.layers.toArray();

            for (const l of layers) {
                if (l.type !== "map-image") continue;

                const mil = l as __esri.MapImageLayer;
                await mil.load();

                if (destroyed || !viewRef.current) return;

                if (mil.title === LAYERS_TITLES.Transport) {
                    const stopLayer = mil.findSublayerById(0);
                    const routeLayer = mil.findSublayerById(1);
                    if (stopLayer) {
                        stopLayer.popupTemplate = {
                            title: `${t("stop")} {stop_name} ({stop_code})`,
                            outFields: ["organization_id", "stop_name", "stop_code", "stop_lon", "stop_lat"],
                            content: (target: any) => createStopPopup(target, view, POPUPS.Stop, locale, failureMessage),
                        };
                    }
                    if (routeLayer) {
                        routeLayer.popupTemplate = {
                            title: `${t("route")} {route_short_name}`,
                            outFields: ["route_id"],
                            content: (target: any) => createRoutePopup(target, view, POPUPS.Route, locale, failureMessage),
                        };
                    }
                } else if (mil.title === LAYERS_TITLES.Roadside) {
                    const energyLayer = mil.findSublayerById(0);
                    const parkingLayer = mil.findSublayerById(1);
                    const bikepathLayer = mil.findSublayerById(4);
                    const parkingZoneLayer = mil.findSublayerById(9);
                    if (energyLayer) {
                        energyLayer.popupTemplate = {
                            title: `${t("charger")} {name}`,
                            outFields: ["siteid"],
                            content: (target: any) => createEnergyPopup(target, view, POPUPS.Energy, locale, failureMessage),
                        };
                    }
                    if (parkingLayer) {
                        parkingLayer.popupTemplate = {
                            title: `${t("parking")} {name}`,
                            outFields: ["siteid"],
                            content: (target: any) => createParkingPopup(target, view, POPUPS.Parking, locale, failureMessage),
                        };
                    }
                    if (bikepathLayer) {
                        bikepathLayer.popupTemplate = {
                            title: `${t("bikepath")} {name}`,
                            outFields: ["siteid"],
                            content: (target: any) => createBikepathPopup(target, view, POPUPS.Bikepath, locale, failureMessage),
                        };
                    }
                    if (parkingZoneLayer) {
                        parkingZoneLayer.popupTemplate = {
                            title: `${t("parkingZone")} {name}`,
                            outFields: ["siteid"],
                            content: (target: any) => createParkingZonePopup(target, view, POPUPS.ParkingZone, locale, failureMessage),
                        };
                    }
                } else if (mil.title === LAYERS_TITLES.Event) {
                    const pointLayer = mil.findSublayerById(0);
                    const lineLayer = mil.findSublayerById(1);
                    const polygonLayer = mil.findSublayerById(2);
                    if (pointLayer) {
                        pointLayer.popupTemplate = {
                            title: `${t("event")} {created_date}`,
                            outFields: ["siteid"],
                            content: (target: any) => createEventPopup(target, view, EVENT_GEOMETRIES.Point, POPUPS.EventPoint, locale, failureMessage),
                        };
                    }
                    if (lineLayer) {
                        lineLayer.popupTemplate = {
                            title: `${t("event")} {created_date}`,
                            outFields: ["siteid"],
                            content: (target: any) => createEventPopup(target, view, EVENT_GEOMETRIES.Line, POPUPS.EventLine, locale, failureMessage),
                        };
                    }
                    if (polygonLayer) {
                        polygonLayer.popupTemplate = {
                            title: `${t("event")} {created_date}`,
                            outFields: ["siteid"],
                            content: (target: any) => createEventPopup(target, view, EVENT_GEOMETRIES.Poly, POPUPS.EventPoly, locale, failureMessage),
                        };
                    }
                }
            }
        };

        (async () => {
            try {
                await setupLayers();
            } catch (error) {
                console.error(error);
            }
        })();

        return () => {
            destroyed = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        isReady,
        locale,
        failureMessage
    ]);
}
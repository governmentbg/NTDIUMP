"use client";


import { useEffect } from "react";
import { LAYERS_TITLES } from "@/features/imap";

type UseMapIdentifyInteractionsProps = {
    viewRef: React.RefObject<__esri.MapView | null>;
    isReady: boolean;
    identifyLayersRef: React.RefObject<__esri.MapImageLayer[]>;
    getGraphicsLayer: () => __esri.GraphicsLayer | undefined;
};

export function useMapIdentifyInteractions({
    viewRef,
    isReady,
    identifyLayersRef,
    getGraphicsLayer,
}: UseMapIdentifyInteractionsProps) {

    useEffect(() => {
        if (!isReady) return;

        const view = viewRef.current;
        if (!view) return;

        let destroyed = false;
        let fatalErrorWatch: __esri.Handle | null = null;
        let clickWatch: __esri.Handle | null = null;
        let pointerWatch: __esri.Handle | null = null;

        const setupInteractions = async () => {
            const { when } = await import("@arcgis/core/core/reactiveUtils");
            const { debounce } = await import("@arcgis/core/core/promiseUtils");
            const IdentifyParameters = (await import("@arcgis/core/rest/support/IdentifyParameters")).default;
            const { identify } = await import("@arcgis/core/rest/identify");
            if (destroyed || !viewRef.current) return;

            const view = viewRef.current;

            fatalErrorWatch = when(
                () => !!viewRef.current?.fatalError,
                () => viewRef.current?.tryFatalErrorRecovery()
            );

            const debouncedIdentify = debounce(async (event: any) => {
                const view = viewRef.current;
                if (!view) return;
                if (view.destroyed) return;
                if (view.interacting) return;

                const geometry = event?.mapPoint;
                if (!geometry) return;

                const graphicsLayer = getGraphicsLayer();
                graphicsLayer?.removeAll();

                const pointerType: string | undefined = event?.native?.pointerType;
                const tolerance = pointerType === "touch" ? 10 : pointerType === "pen" ? 5 : 3;

                try {
                    const layers = identifyLayersRef.current.filter((l) => l.visible);

                    const settled = await Promise.allSettled(
                        layers.map(async (layer) => {
                            const sublayers = (layer as __esri.MapImageLayer)?.sublayers;
                            if (!sublayers) return [];

                            const layerIds = sublayers
                                .toArray()
                                .filter((sl: __esri.Sublayer) => sl.visible && sl.popupTemplate && sl.popupEnabled)
                                .map((sl: __esri.Sublayer) => sl.id);
                            if (!layerIds.length) return [];

                            const params = new IdentifyParameters({
                                geometry,
                                mapExtent: view.extent,
                                width: view.width,
                                height: view.height,
                                returnGeometry: true,
                                layerOption: "all",
                                layerIds: layerIds,
                                tolerance,
                            });

                            if (layer.title === LAYERS_TITLES.Roadside) {
                                params.tolerance = 20;
                            }

                            if (!layer.url) return [];

                            const response = await identify(layer.url, params);
                            if (!response?.results?.length) return [];

                            return response.results.map((res: __esri.IdentifyResult) => {
                                const graphic = res.feature as __esri.Graphic;
                                (graphic as any).sourceLayer = layer.findSublayerById(res.layerId);
                                return graphic;
                            });
                        })
                    );

                    const allResults = settled
                        .filter((r): r is PromiseFulfilledResult<__esri.Graphic[]> => r.status === "fulfilled")
                        .flatMap((r) => r.value);

                    if (allResults.length) {
                        view.openPopup({ features: allResults });
                    }
                } catch (err) {
                    console.error("Identify failed:", err);
                }
            });

            clickWatch = view.on("click", (event) => {
                if (event?.native?.pointerType === "mouse") {
                    debouncedIdentify(event);
                }
            });

            pointerWatch = view.on("pointer-down", (event) => {
                if (event?.native?.pointerType === "pen" || event?.native?.pointerType === "touch") {
                    debouncedIdentify(event);
                }
            });
        };

        (async () => {
            try {
                await setupInteractions();
            } catch (error) {
                console.error(error);
            }
        })();

        return () => {
            destroyed = true;
            fatalErrorWatch?.remove();
            clickWatch?.remove();
            pointerWatch?.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        getGraphicsLayer,
        isReady
    ]);
}
"use client";


import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

const CalciteButton = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteButton
    ),
  { ssr: false }
);

import { useMapContext } from "@/features/imap";
import { ViewUiPortal } from "../ViewUiPortal";

export function IdentifyButton() {
  const { view, isReady, getGraphicsLayer, isMobile } = useMapContext();
  const t = useTranslations("esrimap");
  const sketchRef = useRef<__esri.SketchViewModel | null>(null);

  useEffect(() => {
    if (!view || !isReady || isMobile) return;

    let sketch: __esri.SketchViewModel | null = null;
    let handleSketch: __esri.WatchHandle | null = null;

    (async () => {
      const SketchViewModel = (await import("@arcgis/core/widgets/Sketch/SketchViewModel")).default;
      const IdentifyParameters = (await import("@arcgis/core/rest/support/IdentifyParameters")).default;
      const { identify } = await import("@arcgis/core/rest/identify");
      sketch = new SketchViewModel({
        view,
        layer: getGraphicsLayer()!,
        creationMode: "single",
        updateOnGraphicClick: false,
        polygonSymbol: {
          type: "simple-fill",
          color: [0, 0, 255, 0.1],
          outline: { color: [0, 0, 255, 0.8], width: 1 }
        } as any
      });
      sketchRef.current = sketch;

      handleSketch = sketch.on("create", async (event) => {
        if (event.state !== "complete") return;
        const geometry = event.graphic.geometry;

        try {
          const layers = view.map!.layers.toArray().filter((l) => l.type === "map-image" && l.visible) as __esri.MapImageLayer[];

          const settled = await Promise.allSettled(
            layers.map(async (layer) => {
              const sublayers = layer.sublayers;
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
                tolerance: 3,
              });

              if (!layer.url) return [];

              const response = await identify(layer.url, params);
              if (!response.results?.length) return [];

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
    })();

    return () => {
      handleSketch?.remove();
      sketch?.destroy();
      getGraphicsLayer()?.removeAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, isReady, isMobile]);

  const identifyRect = () => {
    if (!sketchRef.current) return;
    getGraphicsLayer()!.removeAll();
    sketchRef.current.create("rectangle");
  };

  return (
    !isMobile
      ? <ViewUiPortal view={view} position={"top-right" as __esri.UIAddPosition} id="identify-container">
        <CalciteButton
          onClick={identifyRect}
          id="identifyButton"
          className="esri-widget--button"
          title={t("buttons.identify")}
          alignment="center"
          iconStart="cursor-marquee"
          scale="m"
          type="button"
          width="auto">
        </CalciteButton>
      </ViewUiPortal>
      : null
  );
}

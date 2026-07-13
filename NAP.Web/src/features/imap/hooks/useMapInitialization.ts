"use client";


import { useEffect, useState } from "react";
import esriConfig from "@arcgis/core/config";
import { fetchEsriConfig } from "@/shared/hooks";
import { basePath } from "@/shared/utils";
import { BULGARIA_BOUNDS } from "@/shared/constants";
import { EsriConfig } from "@/shared/types";
import { LAYERS_TITLES } from "../constants";

type UseMapInitializationProps = {
  mapDivRef: React.RefObject<HTMLDivElement | null>;
  viewRef: React.RefObject<__esri.MapView | null>;
  identifyLayersRef: React.RefObject<__esri.MapImageLayer[]>;
  setIsReady: React.Dispatch<React.SetStateAction<boolean>>;
  setIsViewCreated: React.Dispatch<React.SetStateAction<boolean>>;
  locale: string;
};

export function useMapInitialization({
  mapDivRef,
  viewRef,
  identifyLayersRef,
  setIsReady,
  setIsViewCreated,
  locale,
}: UseMapInitializationProps) {

  const [esriConfigValue, setEsriConfigValue] = useState<EsriConfig | null>(null);

  useEffect(() => {
    if (!mapDivRef.current) return;
    if (viewRef.current) return;

    let destroyed = false;
    let view: __esri.MapView | null = null;
    let graphicsLayer: __esri.GraphicsLayer | null = null;
    let esriConfigValue: EsriConfig | null = null;

    const initializeMap = async () => {
      esriConfigValue = await fetchEsriConfig();
      esriConfig.portalUrl = esriConfigValue.portalUrl;
      setEsriConfigValue(esriConfigValue);
      if (destroyed || !mapDivRef.current) return;

      const OpenStreetMapLayer = (await import("@arcgis/core/layers/OpenStreetMapLayer")).default;
      const GraphicsLayer = (await import("@arcgis/core/layers/GraphicsLayer")).default;
      const WebMap = (await import("@arcgis/core/WebMap")).default;
      const MapView = (await import("@arcgis/core/views/MapView")).default;
      const Extent = (await import("@arcgis/core/geometry/Extent")).default;
      if (destroyed || !mapDivRef.current) return;

      const webmap = new WebMap({
        portalItem: {
          id: esriConfigValue.webmapId,
          portal: {
            url: esriConfigValue.portalUrl,
          },
          culture: locale,
        },
        basemap: {
          id: "osm",
          title: "OSM",
          baseLayers: [new OpenStreetMapLayer({ opacity: 0.6 })],
          thumbnailUrl: `${basePath}/esri/openstreets.png`,
        },
      });

      const bulgariaExtent = new Extent({
        ...BULGARIA_BOUNDS,
        spatialReference: { wkid: 4326 },
      });

      view = new MapView({
        container: mapDivRef.current!,
        map: webmap,
        extent: bulgariaExtent,
        constraints: {
          rotationEnabled: false,
          geometry: bulgariaExtent,
        },
        popup: {
          dockEnabled: true,
          dockOptions: {
            position: "bottom-left",
            breakpoint: false,
            buttonEnabled: false,
          },
          visibleElements: {
            actionBar: false,
          },
        },
        ui: {
          components: ["attribution"],
        },
      });

      viewRef.current = view;
      setIsViewCreated(true);
      graphicsLayer = new GraphicsLayer();

      await view.when();
      if (destroyed) {
        view.destroy();
        return;
      }

      await webmap.when();
      if (destroyed) {
        view.destroy();
        return;
      }

      const layers = view.map!.layers.toArray();
      identifyLayersRef.current = layers.filter((l) => l.type === "map-image") as __esri.MapImageLayer[];
      for (const l of layers) {
        if (l.title === LAYERS_TITLES.Transport) {
          l.visible = true;
        } else {
          l.visible = false;
        }
      }

      await view.goTo(bulgariaExtent, { animate: false });
      if (destroyed) {
        view.destroy();
        return;
      }

      view.constraints.minScale = view.scale * 1.5;
      view.map!.add(graphicsLayer);

      setIsReady(true);
    };

    (async () => {
      try {
        await initializeMap();
      } catch (error) {
        console.error(error);
      }
    })();

    return () => {
      destroyed = true;

      if (viewRef.current) {
        viewRef.current.container = null;
        viewRef.current.destroy();
        viewRef.current = null;
      }

      identifyLayersRef.current = [];
      setIsReady(false);
      setIsViewCreated(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return { esriConfigValue }
}
"use client";

import { useEffect, useState } from "react";
import { EsriConfig } from "@/shared/types";
import { basePath } from "@/shared/utils";

type UseMapViewModelsProps = {
  viewRef: React.RefObject<__esri.MapView | null>;
  toggleVMRef: React.RefObject<__esri.BasemapToggleViewModel | null>;
  locateVMRef: React.RefObject<__esri.LocateViewModel | null>;
  homeVMRef: React.RefObject<__esri.HomeViewModel | null>;
  esriConfigValue: EsriConfig | null;
  setActiveBasemapId: React.Dispatch<React.SetStateAction<string>>;
  isReady: boolean;
};

export function useMapViewModels({
  viewRef,
  toggleVMRef,
  locateVMRef,
  homeVMRef,
  esriConfigValue,
  setActiveBasemapId,
  isReady,
}: UseMapViewModelsProps) {
  const [isViewModelsReady, setIsViewModelsReady] = useState(false);

  useEffect(() => {
    if (!isReady) return;

    const view = viewRef.current;
    if (!view) return;
    if (!esriConfigValue) return;

    let destroyed = false;
    setIsViewModelsReady(false);

    const setupViewModels = async () => {
      const TileLayer = (await import("@arcgis/core/layers/TileLayer")).default;
      const BasemapToggleViewModel = (await import("@arcgis/core/widgets/BasemapToggle/BasemapToggleViewModel")).default;
      if (destroyed || !viewRef.current) return;

      toggleVMRef.current = new BasemapToggleViewModel({
        view,
        nextBasemap: {
          id: "world-imagery",
          title: "World Imagery + Labels",
          baseLayers: [new TileLayer({ url: esriConfigValue.worldImageryBaseUrl})],
          referenceLayers: [new TileLayer({ url: esriConfigValue.worldImageryReferenceUrl})],
          thumbnailUrl: `${basePath}/esri/imagerywithlabels.png`,
        },
      });

      const LocateViewModel = (await import("@arcgis/core/widgets/Locate/LocateViewModel")).default;
      if (destroyed || !viewRef.current) return;

      locateVMRef.current = new LocateViewModel({
        view,
        popupEnabled: false,
        graphic: {
          visible: false
        },
      });

      const HomeViewModel = (await import("@arcgis/core/widgets/Home/HomeViewModel")).default;
      if (destroyed || !viewRef.current) return;

      homeVMRef.current = new HomeViewModel({
        view,
      });

      setActiveBasemapId(view.map?.basemap?.id || "osm");
      setIsViewModelsReady(true);
    };

    (async () => {
      try {
        await setupViewModels();
      } catch (error) {
        console.error(error);
      }
    })();

    return () => {
      destroyed = true;
      toggleVMRef.current = null;
      locateVMRef.current = null;
      homeVMRef.current = null;
      setIsViewModelsReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    esriConfigValue,
    setActiveBasemapId,
    isReady
  ]);

  return { isViewModelsReady };
}

"use client";

import esriConfig from "@arcgis/core/config";

if (typeof window !== "undefined") {
  esriConfig.assetsPath = "https://js.arcgis.com/4.33/@arcgis/core/assets";
}

import { defineCustomElements as defineCalcite } from "@esri/calcite-components/dist/loader";
import { defineCustomElements as defineMapElements } from "@arcgis/map-components/loader";
if (typeof window !== "undefined") {
  defineCalcite(window);
  defineMapElements(window);
}

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { createContext, useContext, useRef, useState, useEffect, useCallback, ReactNode, Suspense } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
const CalciteScrim = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteScrim
    ),
  { ssr: false }
);

const CalciteLoader = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteLoader
    ),
  { ssr: false }
);

import {
  LAYERS_TITLES, theme, PopupManager,
  useMapInitialization, useMapViewModels,
  useMapLayerPopups, useMapIdentifyInteractions
} from "@/features/imap";

type MapContextValue = {
  view: __esri.MapView | null;
  activeBasemapId?: string;
  toggleBasemap: () => Promise<void>;
  locate: () => void;
  goHome: () => void;
  isReady: boolean;
  getGraphicsLayer: () => __esri.GraphicsLayer | undefined;
  getProvisionalRouteSublayers: () => __esri.Sublayer[];
  zoomTo: (value: any) => void;
  isMobile: boolean;
};

type Props = {
  children: ReactNode;
};

const MapContext = createContext<MapContextValue | undefined>(undefined);

export function MapProvider({ children }: Props) {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<__esri.MapView | null>(null);
  const toggleVMRef = useRef<__esri.BasemapToggleViewModel | null>(null);
  const locateVMRef = useRef<__esri.LocateViewModel | null>(null);
  const homeVMRef = useRef<__esri.HomeViewModel | null>(null);
  const identifyLayersRef = useRef<__esri.MapImageLayer[]>([]);
  const initializedRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [isViewCreated, setIsViewCreated] = useState(false);
  const [activeBasemapId, setActiveBasemapId] = useState<string>("osm");

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const locale = useLocale();
  const t = useTranslations("esrimap.common");
  const failureMessage = t("failure");

  const toggleBasemap = useCallback(async () => {
    try {
      await toggleVMRef.current?.toggle();
      setActiveBasemapId(viewRef.current?.map?.basemap?.id || "osm");
    } catch (e) {
      console.warn("Basemap toggle failed:", e);
    }
  }, []);

  const getGraphicsLayer = useCallback(() => {
    if (!viewRef?.current?.map) return undefined;

    return viewRef.current!.map!.allLayers
      .toArray()
      .filter((l) => l.type === "graphics")[0] as __esri.GraphicsLayer | undefined;
  }, []);

  const locate = useCallback(() => {
    try {
      locateVMRef.current?.locate();
    } catch (e) {
      console.warn("Use geolocation failed:", e);
    }
  }, []);

  const { esriConfigValue } = useMapInitialization({
    mapDivRef,
    viewRef,
    identifyLayersRef,
    setIsReady,
    setIsViewCreated,
    locale,
  });

  const { isViewModelsReady } = useMapViewModels({
    viewRef,
    toggleVMRef,
    locateVMRef,
    homeVMRef,
    esriConfigValue,
    setActiveBasemapId,
    isReady,
  });

  useMapLayerPopups({
    viewRef,
    isReady,
    locale,
    t,
    failureMessage,
  });

  useMapIdentifyInteractions({
    viewRef,
    isReady,
    identifyLayersRef,
    getGraphicsLayer,
  });

  useEffect(() => {
    if (!isReady) return;
    if (!isViewModelsReady) return;
    if (initializedRef.current) return;

    initializedRef.current = true;

    if (viewRef.current?.map?.basemap?.id !== "world-imagery") {
      toggleBasemap();
    }

    locate();

  }, [isReady, isViewModelsReady, toggleBasemap, locate]);

  const goHome = () => {
    homeVMRef.current?.go();
  };

  const zoomTo = (target: any) => {
    viewRef.current?.goTo(target);
  };

  const getProvisionalRouteSublayers = () => {
    const transportLayer = viewRef.current?.map?.allLayers
      .toArray()
      .filter((l) => l.type === "map-image" && l.title === LAYERS_TITLES.Transport)[0] as __esri.MapImageLayer | undefined;
    const found = [] as __esri.Sublayer[];
    const first = transportLayer?.findSublayerById(13) as __esri.Sublayer | undefined;
    if (first) {
      found.push(first!);
    }
    return found;
  };

  return (
    <MapContext.Provider
      value={{ view: isViewCreated ? viewRef.current : null, activeBasemapId, isReady, toggleBasemap, locate, goHome, zoomTo, isMobile, getProvisionalRouteSublayers, getGraphicsLayer }}>
      <div className="esrimap-shell">
        <div ref={mapDivRef} id="mapDiv" />
        {!isReady && (
          <Suspense fallback={null}>
            <CalciteScrim>
              <CalciteLoader id="mapLoader"/>
            </CalciteScrim>
          </Suspense>
        )}
      </div>
      {isReady && <PopupManager />}
      {children}
    </MapContext.Provider>
  );
};

export function useMapContext() {
  const context = useContext(MapContext);
  if (context === undefined) {
    throw new Error("useMapContext must be used within a MapProvider");
  }
  return context;
};
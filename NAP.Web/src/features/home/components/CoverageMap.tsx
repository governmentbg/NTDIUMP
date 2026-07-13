"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useTranslations } from "next-intl";
import throttle from "lodash.throttle";
import { Card, Spinner } from "@/shared/components";
import { useRegionGeocoding } from "../hooks/useRegionGeocoding";
import { MapTooltip } from "./MapTooltip";

interface CoverageMapProps {
  regions: string[];
}

export function CoverageMap({ regions }: CoverageMapProps) {
  const t = useTranslations("home");
  const mapDiv = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const viewRef = useRef<any>(null);
  const graphicsLayerRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [tooltipData, setTooltipData] = useState<{
    content: string;
    x: number;
    y: number;
    visible: boolean;
  }>({
    content: "",
    x: 0,
    y: 0,
    visible: false,
  });
  const { coordinates: regionCoordinates, loading: geocodingLoading } = useRegionGeocoding(regions);

  // Check if ArcGIS is already loaded
  useEffect(() => {
    const win = window as any;
    if (win.require && !isLoaded) {
      setIsLoaded(true);
    }
  }, [isLoaded]);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || mapRef.current) return;

    const win = window as any;
    if (!win.require) return;

    win.require(["esri/Map", "esri/Basemap", "esri/layers/WebTileLayer", "esri/layers/GraphicsLayer"], (Map: any, Basemap: any, WebTileLayer: any, GraphicsLayer: any) => {
      const tileUrl = "https://{subDomain}.basemaps.cartocdn.com/light_all/{level}/{col}/{row}.png";

      const tileLayer = new WebTileLayer({
        urlTemplate: tileUrl,
        subDomains: ["a", "b", "c", "d"],
        copyright: "© OpenStreetMap contributors, © CARTO"
      });

      const basemap = new Basemap({
        baseLayers: [tileLayer]
      });

      graphicsLayerRef.current = new GraphicsLayer();

      mapRef.current = new Map({
        basemap: basemap,
        layers: [graphicsLayerRef.current],
      });

      setIsMapReady(true);
    });
  }, [isLoaded]);


  // Create MapView
  useEffect(() => {
    if (!isLoaded || !mapDiv.current || !isMapReady || viewRef.current) {
      return;
    }

    let view: any = null;
    let mounted = true;

    const win = window as any;
    if (!win.require) return;

    win.require(
      ["esri/views/MapView"],
      (MapView: any) => {
        if (!mapDiv.current || !mounted) return;

        view = new MapView({
          container: mapDiv.current,
          map: mapRef.current,
          center: [25.4858, 42.7339],
          zoom: 7,
          ui: {
            components: ["zoom"],
          },
          popup: {
            dockEnabled: false,
            dockOptions: {
              buttonEnabled: false,
            },
          },
        });

        view.when(() => {
          if (!mounted) {
            view.destroy();
            return;
          }
          viewRef.current = view;

          // Add hover tooltip with throttling
          const handlePointerMove = throttle(
            (event: any) => {
              view.hitTest(event, { include: graphicsLayerRef.current ? [graphicsLayerRef.current] : [] }).then((response: any) => {
                if (response.results.length > 0) {
                  const graphic = response.results[0].graphic;
                  if (graphic && graphic.attributes && graphic.attributes.name) {
                    if (mapDiv.current) {
                      mapDiv.current.style.cursor = "pointer";
                    }
                    setTooltipData({
                      content: graphic.attributes.name,
                      x: event.native.clientX,
                      y: event.native.clientY,
                      visible: true,
                    });
                  } else {
                    if (mapDiv.current) {
                      mapDiv.current.style.cursor = "default";
                    }
                    setTooltipData((prev) => ({ ...prev, visible: false }));
                  }
                } else {
                  if (mapDiv.current) {
                    mapDiv.current.style.cursor = "default";
                  }
                  setTooltipData((prev) => ({ ...prev, visible: false }));
                }
              });
            },
            100,
            { leading: true, trailing: true }
          );

          view.on("pointer-move", handlePointerMove);
        });
      },
      (error: Error) => {
        console.error("Error loading MapView:", error);
      }
    );

    return () => {
      mounted = false;
      if (view && view !== viewRef.current) {
        view.destroy();
      }
    };
  }, [isLoaded, isMapReady]);

  // Add markers for regions
  useEffect(() => {
    if (!viewRef.current || !graphicsLayerRef.current || regionCoordinates.length === 0 || geocodingLoading) {
      return;
    }

    const win = window as any;
    if (!win.require) return;

    win.require(
      ["esri/Graphic", "esri/geometry/Point"],
      (Graphic: any, Point: any) => {
        // Clear existing graphics
        graphicsLayerRef.current.removeAll();

        // Add markers for each region
        regionCoordinates.forEach((region) => {
          const point = new Point({
            longitude: region.longitude,
            latitude: region.latitude,
          });

          const markerSymbol = {
            type: "simple-marker",
            color: [59, 130, 246, 0.8],
            size: "16px",
            outline: {
              color: [255, 255, 255, 1],
              width: 2,
            },
          };

          const graphic = new Graphic({
            geometry: point,
            symbol: markerSymbol,
            attributes: {
              name: region.region,
            },
          });

          graphicsLayerRef.current.add(graphic);
        });

        // Auto-zoom to fit all markers
        if (regionCoordinates.length > 0) {
          const lons = regionCoordinates.map((r) => r.longitude);
          const lats = regionCoordinates.map((r) => r.latitude);
          const minLon = Math.min(...lons);
          const maxLon = Math.max(...lons);
          const minLat = Math.min(...lats);
          const maxLat = Math.max(...lats);

          const lonPadding = (maxLon - minLon) * 0.2 || 0.5;
          const latPadding = (maxLat - minLat) * 0.2 || 0.5;

          viewRef.current.goTo({
            target: {
              type: "extent",
              xmin: minLon - lonPadding,
              ymin: minLat - latPadding,
              xmax: maxLon + lonPadding,
              ymax: maxLat + latPadding,
            },
          }).catch((error: Error) => {
            console.error("Error centering map:", error);
          });
        }
      }
    );
  }, [regionCoordinates, geocodingLoading, t]);

  return (
    <>
      <Script
        src="https://js.arcgis.com/4.33/"
        onLoad={() => setIsLoaded(true)}
        strategy="afterInteractive"
      />
      <Card className="overflow-hidden h-full flex flex-col relative group transition-all duration-300 hover:shadow-2xl border-2 hover:border-primary/30">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />

        <div className="p-6 pb-4 relative z-20">
          <h3 className="text-xl font-semibold mb-2 transition-colors duration-200 group-hover:text-primary">{t("coverageMap")}</h3>
          <p className="text-sm text-muted-foreground">
            {t("coverageMapDescription")}
          </p>
        </div>
        <div className="relative flex-1 min-h-[400px]">
          <div
            ref={mapDiv}
            className="w-full h-full rounded-b-xl overflow-hidden"
            style={{ width: "100%", height: "100%" }}
          />
          {(!isMapReady || geocodingLoading) && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/80 backdrop-blur-sm">
              <Spinner label={geocodingLoading ? "Geocoding regions..." : t("loadingMap")} centered={false} />
            </div>
          )}
        </div>
      </Card>
      <MapTooltip data={tooltipData} />
    </>
  );
}

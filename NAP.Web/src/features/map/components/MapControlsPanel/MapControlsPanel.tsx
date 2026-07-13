"use client";

import { useEffect, useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { MapPin, Bus, Navigation } from "lucide-react";
import { useRoutingContext } from "@/features/map";
import { Toggle } from "@/shared/components";
import { basePath } from "@/shared/utils";

export function MapControlsPanel() {
  const t = useTranslations("map");
  const tRouting = useTranslations("map.routing");
  const tLayers = useTranslations("map.layers");
  const {
    stopsLayerVisible,
    setStopsLayerVisible,
    vehiclesLayerVisible,
    setVehiclesLayerVisible,
    allItineraries,
    selectedStop,
    selectedVehicle,
    basemapStyle,
    toggleBasemap,
  } = useRoutingContext();

  // Show thumbnail of the *next* basemap (what you'll switch to)
  const basemapThumbnail = useMemo(
    () => (basemapStyle === "osm" ? `${basePath}/esri/imagerywithlabels.png` : `${basePath}/esri/openstreets.png`),
    [basemapStyle]
  );

  const [isMobile, setIsMobile] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [routingSheetOpen, setRoutingSheetOpen] = useState(false);

  const hasRouteResults = allItineraries.length > 0;
  const hasEntityDetails = selectedStop !== null || selectedVehicle !== null;

  // Hide panel when routing sheet is open or entity details/route results shown
  const shouldHidePanel = routingSheetOpen || hasEntityDetails || hasRouteResults;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Expose routing sheet open state handler via custom event
  useEffect(() => {
    const handleRoutingSheetChange = (e: CustomEvent<{ open: boolean }>) => {
      setRoutingSheetOpen(e.detail.open);
    };

    window.addEventListener(
      "routing-sheet-change" as any,
      handleRoutingSheetChange as EventListener
    );
    return () =>
      window.removeEventListener(
        "routing-sheet-change" as any,
        handleRoutingSheetChange as EventListener
      );
  }, []);

  const handleRoutingButtonClick = () => {
    // Dispatch event to open routing sheet
    window.dispatchEvent(
      new CustomEvent("open-routing-sheet", { detail: { open: true } })
    );
  };

  if (shouldHidePanel) {
    return null;
  }

  if (isMobile) {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-[40] pointer-events-none">
        <div className="pointer-events-auto bg-white  border border-border shadow-2xl rounded-lg p-3 space-y-2">
          {/* Layer controls - horizontal layout */}
          <div className="flex gap-2">
            <Toggle
              pressed={stopsLayerVisible}
              onPressedChange={setStopsLayerVisible}
              variant="outline"
              className="justify-start h-11 flex-1 text-foreground"
            >
              <MapPin className="h-4 w-4 mr-2" />
              {tLayers("stops")}
            </Toggle>
            <Toggle
              pressed={vehiclesLayerVisible}
              onPressedChange={setVehiclesLayerVisible}
              variant="outline"
              className="justify-start h-11 flex-1 text-foreground"
            >
              <Bus className="h-4 w-4 mr-2" />
              {tLayers("vehicles")}
            </Toggle>
          </div>

          {/* Basemap toggle and Routing button - horizontal layout */}
          <div className="flex gap-2">
            {/* Basemap toggle */}
            <button
              onClick={toggleBasemap}
              title={tLayers("basemap")}
              className="h-11 border border-border rounded-lg overflow-hidden hover:ring-2 hover:ring-primary/50 transition-all duration-200 flex-shrink-0"
            >
              <Image
                src={basemapThumbnail}
                alt={tLayers("basemap")}
                width={60}
                height={44}
                className="object-cover h-full w-auto"
              />
            </button>

            {/* Routing button */}
            <button
              onClick={handleRoutingButtonClick}
              className="flex-1 bg-map-button hover:bg-map-button/90 text-map-button-foreground text-sm font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-lg min-h-[44px]"
            >
              <Navigation className="h-4 w-4" />
              {tRouting("routePlanner")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop layout - floating panel bottom-left
  return (
    <div
      className="fixed bottom-8 left-4 z-[40] bg-white  border rounded-lg p-4 shadow-lg max-w-[320px] pointer-events-auto"
      style={{ willChange: "transform" }}
    >
      <div className="space-y-3">
        {/* Layer controls */}
        <div className="flex flex-col gap-2">
          <Toggle
            pressed={stopsLayerVisible}
            onPressedChange={setStopsLayerVisible}
            variant="outline"
            className="justify-start text-foreground"
          >
            <MapPin className="h-4 w-4 mr-2" />
            {tLayers("stops")}
          </Toggle>
          <Toggle
            pressed={vehiclesLayerVisible}
            onPressedChange={setVehiclesLayerVisible}
            variant="outline"
            className="justify-start text-foreground"
          >
            <Bus className="h-4 w-4 mr-2" />
            {tLayers("vehicles")}
          </Toggle>
        </div>

        {/* Basemap toggle */}
        <button
          onClick={toggleBasemap}
          title={tLayers("basemap")}
          className="w-full h-12 border border-border rounded-lg overflow-hidden hover:ring-2 hover:ring-primary/50 transition-all duration-200"
        >
          <Image
            src={basemapThumbnail}
            alt={tLayers("basemap")}
            width={120}
            height={48}
            className="object-cover w-full h-full"
          />
        </button>

        {/* Routing button */}
        <button
          onClick={handleRoutingButtonClick}
          className="w-full bg-map-button hover:bg-map-button/90 text-map-button-foreground text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-lg"
        >
          <Navigation className="h-4 w-4" />
          {tRouting("routePlanner")}
        </button>
      </div>
    </div>
  );
}

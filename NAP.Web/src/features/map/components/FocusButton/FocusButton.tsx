"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { BULGARIA_BOUNDS } from "@/shared/constants";

const CalciteButton = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteButton
    ),
  { ssr: false }
);

interface FocusButtonProps {
  view: any;
}

export function FocusButton({ view }: FocusButtonProps) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [isClient, setIsClient] = useState(false);
  const { selectedItinerary } = useRoutingContext();
  const t = useTranslations("map");

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!view) return;

    const el = document.createElement("div");
    el.className = "esri-component";
    el.id = "focus-button-container";
    view.ui.add(el, "top-left");
    setContainer(el);

    return () => {
      try {
        view.ui.remove(el);
      } catch { /* ignore */ }
      el.remove();
      setContainer(null);
    };
  }, [view]);

  const handleFocus = useCallback(() => {
    if (!view) return;

    const win = window as any;
    if (!win.require) return;

    win.require(["esri/geometry/Extent"], (Extent: any) => {
      let extent: any;

      if (selectedItinerary && selectedItinerary.legs.length > 0) {
        // Calculate extent from route legs
        let minLon = Infinity;
        let maxLon = -Infinity;
        let minLat = Infinity;
        let maxLat = -Infinity;

        selectedItinerary.legs.forEach((leg) => {
          // Include from/to points
          if (leg.from) {
            minLon = Math.min(minLon, leg.from.lon);
            maxLon = Math.max(maxLon, leg.from.lon);
            minLat = Math.min(minLat, leg.from.lat);
            maxLat = Math.max(maxLat, leg.from.lat);
          }
          if (leg.to) {
            minLon = Math.min(minLon, leg.to.lon);
            maxLon = Math.max(maxLon, leg.to.lon);
            minLat = Math.min(minLat, leg.to.lat);
            maxLat = Math.max(maxLat, leg.to.lat);
          }
        });

        // Add padding to extent (10%)
        const lonPadding = (maxLon - minLon) * 0.1;
        const latPadding = (maxLat - minLat) * 0.1;

        extent = new Extent({
          xmin: minLon - lonPadding,
          ymin: minLat - latPadding,
          xmax: maxLon + lonPadding,
          ymax: maxLat + latPadding,
          spatialReference: { wkid: 4326 },
        });
      } else {
        // Focus on Bulgaria
        extent = new Extent({
          ...BULGARIA_BOUNDS,
          spatialReference: { wkid: 4326 },
        });
      }

      view.goTo(extent, { duration: 500 });
    });
  }, [view, selectedItinerary]);

  if (!container || !isClient) return null;

  const hasRoute = selectedItinerary && selectedItinerary.legs.length > 0;
  const title = hasRoute ? t("focusOnRoute") : t("focusOnBulgaria");

  return createPortal(
    <CalciteButton
      id="focusButton"
      className="esri-widget--button"
      title={title}
      iconStart="home"
      scale="m"
      width="auto"
      onClick={handleFocus}
    />,
    container
  );
}

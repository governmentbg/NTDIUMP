"use client";

import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "@/features/map";
import { basePath } from "@/shared/utils";

interface BasemapButtonProps {
  view: any;
}

export function BasemapButton({ view }: BasemapButtonProps) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const { basemapStyle, toggleBasemap } = useRoutingContext();
  const t = useTranslations("map.layers");

  // Show thumbnail of the *next* basemap (what you'll switch to)
  const iconSrc = useMemo(
    () => (basemapStyle === "osm" ? `${basePath}/esri/imagerywithlabels.png` : `${basePath}/esri/openstreets.png`),
    [basemapStyle]
  );

  useEffect(() => {
    if (!view) return;

    const el = document.createElement("div");
    el.className = "esri-component";
    el.id = "basemap-toggle-container";
    view.ui.add(el, "bottom-left");
    setContainer(el);

    return () => {
      try {
        view.ui.remove(el);
      } catch { /* ignore */ }
      el.remove();
      setContainer(null);
    };
  }, [view]);

  if (!container) return null;

  return createPortal(
    <button
      onClick={toggleBasemap}
      title={t("basemap")}
      className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer"
      style={{ padding: 0, lineHeight: 0 }}
    >
      <Image
        src={iconSrc}
        alt={t("basemap")}
        width={80}
        height={53}
        draggable={false}
        style={{ display: "block", pointerEvents: "none" }}
      />
    </button>,
    container
  );
}

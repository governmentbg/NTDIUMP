"use client";

import dynamic from "next/dynamic";
import { CSSProperties, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRoutingContext } from "@/features/map";

const CalciteAction = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteAction
    ),
  { ssr: false }
);

// Match esrimap ActionBar styling - horizontal layout
const buttonStyle: CSSProperties = {
  marginRight: "5px",
};

const lastButtonStyle: CSSProperties = {
  marginRight: "0px",
};

const mobileButtonStyle: CSSProperties = {
  marginBottom: "5px",
  width: "fit-content",
  height: "48px",
};

const mobileLastButtonStyle: CSSProperties = {
  marginBottom: "0px",
  width: "fit-content",
  height: "48px",
};

// Calcite CSS variables matching esrimap page.css
const calciteVars = {
  "--calcite-corner-radius": "4px",
  "--calcite-color-focus": "transparent",
  "--calcite-internal-color-focus": "transparent",
  "--calcite-action-bar-shadow": "none",
} as CSSProperties;

export function LayerControls() {
  const t = useTranslations("map.layers");
  const [isMobile, setIsMobile] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const {
    stopsLayerVisible,
    setStopsLayerVisible,
    vehiclesLayerVisible,
    setVehiclesLayerVisible,
  } = useRoutingContext();

  useEffect(() => {
    setIsClient(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!isClient) return null;

  const getButtonStyle = (isActive: boolean, isLast: boolean): CSSProperties => {
    const baseStyle = isMobile
      ? (isLast ? mobileLastButtonStyle : mobileButtonStyle)
      : (isLast ? lastButtonStyle : buttonStyle);

    return {
      ...baseStyle,
      ...calciteVars,
      "--calcite-action-background-color": isActive ? "#FFCA28" : "#015B94",
      "--calcite-action-background-color-hover": "#FFCA28",
      "--calcite-action-background-color-press": "#FFCA28",
      "--calcite-action-text-color": isActive ? "#015B94" : "#ffffff",
      "--calcite-action-text-color-hover": "#015B94",
      "--calcite-action-text-color-press": "#015B94",
      "--calcite-ui-icon-color": isActive ? "#015B94" : "#ffffff",
    } as CSSProperties;
  };

  return (
    <div
      className="absolute z-[40] flex flex-row items-start"
      style={{
        top: "15px",
        left: "15px",
      }}
    >
      <CalciteAction
        className="actionBar"
        icon="pin"
        scale="s"
        title={t("stops")}
        text={isMobile ? t("stops") : undefined}
        textEnabled={isMobile}
        active={stopsLayerVisible || undefined}
        onClick={() => setStopsLayerVisible(!stopsLayerVisible)}
        style={getButtonStyle(stopsLayerVisible, false)}
      />
      <CalciteAction
        className="actionBar"
        icon="bus"
        scale="s"
        title={t("vehicles")}
        text={isMobile ? t("vehicles") : undefined}
        textEnabled={isMobile}
        active={vehiclesLayerVisible || undefined}
        onClick={() => setVehiclesLayerVisible(!vehiclesLayerVisible)}
        style={getButtonStyle(vehiclesLayerVisible, true)}
      />
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { CSSProperties, useMemo } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@mui/material";

const CalcitePanel = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalcitePanel
    ),
  { ssr: false }
);

import { useMapContext } from "@/features/imap";
import { ViewUiPortal } from "../ViewUiPortal";
import { basePath } from "@/shared/utils";

const buttonStyle: CSSProperties = {
  background: "transparent",
  border: "none",
  padding: 0,
  cursor: "pointer",
};

const imageStyle: CSSProperties = {
  width: "100%",
  maxWidth: "10em",
  height: "4em",
  display: "block",
  pointerEvents: "none",
};

export function BasemapButton() {
  const { view, activeBasemapId, toggleBasemap } = useMapContext();
  const t = useTranslations("esrimap");

  const iconSrc = useMemo(
    () => (activeBasemapId === "osm" ? `${basePath}/esri/imagerywithlabels.png` : `${basePath}/esri/openstreets.png`),
    [activeBasemapId]
  );

  return (
    <ViewUiPortal view={view} position={"bottom-right" as __esri.UIAddPosition} id="basemap-container">
      <CalcitePanel
        id="basemapPanel"
        style={{
          background: "transparent",
          boxShadow: "none"
        }}
      >
        <Button
          id="basemapButton"
          title={t("buttons.basemap")}
          onClick={toggleBasemap}
          style={buttonStyle}
        >
          <Image
            loading="lazy"
            src={iconSrc}
            alt="Basemap"
            draggable={false}
            height={53}
            width={80}
            style={imageStyle}
          />
        </Button>
      </CalcitePanel>
    </ViewUiPortal>
  );
}
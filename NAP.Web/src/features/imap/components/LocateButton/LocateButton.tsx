"use client";


import dynamic from "next/dynamic";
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

export function LocateButton() {
  const { view, locate } = useMapContext();
  const t = useTranslations("esrimap");

  return (
    <ViewUiPortal view={view} position={"top-right" as __esri.UIAddPosition} id="locate-container">
      <CalciteButton
        id="locateButton"
        className="esri-widget--button"
        title={t("buttons.locate")}
        iconStart="gps-off"
        scale="m"
        width="auto"
        onClick={locate}
      ></CalciteButton>
    </ViewUiPortal>
  );
}

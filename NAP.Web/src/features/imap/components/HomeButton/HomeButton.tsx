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

export function HomeButton() {
  const { view, goHome, isMobile } = useMapContext();
  const t = useTranslations("esrimap");

  return (
    !isMobile
      ? <ViewUiPortal view={view} position={"top-right" as __esri.UIAddPosition} id="home-container">
        <CalciteButton
          id="homeButton"
          className="esri-widget--button"
          title={t("buttons.home")}
          iconStart="home"
          scale="m"
          width="auto"
          onClick={goHome}
        ></CalciteButton>
      </ViewUiPortal>
      : null
  );
}

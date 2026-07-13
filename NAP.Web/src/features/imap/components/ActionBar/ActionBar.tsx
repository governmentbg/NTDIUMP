"use client";


import dynamic from "next/dynamic";
import { CSSProperties, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const CalciteAction = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteAction
    ),
  { ssr: false }
);

const CalciteActionBar = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteActionBar
    ),
  { ssr: false }
);

import { useMapContext, LAYERS_TITLES } from "@/features/imap";
import { ViewUiPortal } from "../ViewUiPortal";

const buttonStyle: CSSProperties = {
  margin: "0px 5px"
};

const lastButtonStyle: CSSProperties = {
  margin: "0px 0px 0px 5px"
};

const mobileButtonStyle: CSSProperties = {
  width: "100%",
  height: "48px",
  marginBottom: "2px"
};

export function ActionBar() {
  const { view, isMobile, isReady } = useMapContext();
  const [roadActive, setRoadActive] = useState(false);
  const [railwayActive, setRailwayActive] = useState(false);
  const [transportActive, setTransportActive] = useState(true);
  const [eventActive, setEventActive] = useState(false);
  const [roadsideActive, setRoadsideActive] = useState(false);
  const t = useTranslations("esrimap");

  useEffect(() => {
    if (!view || !isReady) return;
    const road = view!.map!.allLayers.find(l => l.title === LAYERS_TITLES.Road);
    if (road) {
      setRoadActive(road.visible);
    };

    const railway = view!.map!.allLayers.find(l => l.title === LAYERS_TITLES.Railway);
    if (railway) {
      setRailwayActive(railway.visible);
    };

    const transport = view!.map!.allLayers.find(l => l.title === LAYERS_TITLES.Transport);
    if (transport) {
      setTransportActive(transport.visible);
    };

    const event = view!.map!.allLayers.find(l => l.title === LAYERS_TITLES.Event);
    if (event) {
      setEventActive(event.visible);
    };

    const roadside = view!.map!.allLayers.find(l => l.title === LAYERS_TITLES.Roadside);
    if (roadside) {
      setRoadsideActive(roadside.visible);
    };

    const roadWatch = road?.watch("visible", (v: boolean) => setRoadActive(!!v)) ?? null;
    const trainWatch = railway?.watch("visible", (v: boolean) => setRailwayActive(!!v)) ?? null;
    const busWatch = transport?.watch("visible", (v: boolean) => setTransportActive(!!v)) ?? null;
    const eventWatch = event?.watch("visible", (v: boolean) => setEventActive(!!v)) ?? null;
    const roadsideWatch = roadside?.watch("visible", (v: boolean) => setRoadsideActive(!!v)) ?? null;

    return () => {
      roadWatch?.remove();
      trainWatch?.remove();
      busWatch?.remove();
      eventWatch?.remove();
      roadsideWatch?.remove();
    }
  }, [view, isReady])

  const toggleLayer = (title: string, setActive: (value: boolean) => void) => {
    if (!view) return;
    const layer = view.map!.allLayers.find((l) => l.title === title);
    if (!layer) return;

    const newVisible = !layer.visible;
    layer.visible = newVisible;
    setActive(newVisible);
  };

  return (
    <ViewUiPortal view={view} position={"top-right" as __esri.UIAddPosition} id="actionBar-container">
      {!isMobile
        ? <div className="actionBar-wrapper">
          <CalciteAction className="actionBar" scale="s" title={t("buttons.actionBar.transport")} icon="bus" style={buttonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Transport, setTransportActive)} active={transportActive}></CalciteAction>
          <CalciteAction className="actionBar" scale="s" title={t("buttons.actionBar.events")} icon="flag" style={buttonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Event, setEventActive)} active={eventActive}></CalciteAction>
          <CalciteAction className="actionBar" scale="s" title={t("buttons.actionBar.roadsideFacilities")} icon="initiative" style={buttonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Roadside, setRoadsideActive)} active={roadsideActive}></CalciteAction>
          <CalciteAction className="actionBar" scale="s" title={t("buttons.actionBar.ria")} icon="car" style={buttonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Road, setRoadActive)} active={roadActive}></CalciteAction>
          <CalciteAction className="actionBar" scale="s" title={t("buttons.actionBar.nric")} icon="fork-right" style={lastButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Railway, setRailwayActive)} active={railwayActive}></CalciteAction>
        </div>
        : <CalciteActionBar scale="m">
          <CalciteAction alignment="center" className="actionBar" scale="s" text={t("buttons.actionBar.transport")} title={t("buttons.actionBar.transport")} icon="bus" style={mobileButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Transport, setTransportActive)} active={transportActive} textEnabled={false}></CalciteAction>
          <CalciteAction alignment="center" className="actionBar" scale="s" text={t("buttons.actionBar.events")} title={t("buttons.actionBar.events")} icon="flag" style={mobileButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Event, setEventActive)} active={eventActive} textEnabled={false}></CalciteAction>
          <CalciteAction alignment="center" className="actionBar" scale="s" text={t("buttons.actionBar.roadsideFacilities")} title={t("buttons.actionBar.roadsideFacilities")} icon="initiative" style={mobileButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Roadside, setRoadsideActive)} active={roadsideActive} textEnabled={false}></CalciteAction>
          <CalciteAction alignment="center" className="actionBar" scale="s" text={t("buttons.actionBar.ria")} title={t("buttons.actionBar.ria")} icon="car" style={mobileButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Road, setRoadActive)} active={roadActive} textEnabled={false}></CalciteAction>
          <CalciteAction alignment="center" className="actionBar" scale="s" text={t("buttons.actionBar.nric")} title={t("buttons.actionBar.nric")} icon="fork-right" style={mobileButtonStyle} onClick={() => toggleLayer(LAYERS_TITLES.Railway, setRailwayActive)} active={railwayActive} textEnabled={false}></CalciteAction>
        </CalciteActionBar>}
    </ViewUiPortal>
  );
}

"use client";


import dynamic from "next/dynamic";
import { CSSProperties, useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";

const ArcgisLayerList = dynamic(
  () =>
    import("@arcgis/map-components-react").then(
      (mod) => mod.ArcgisLayerList
    ),
  { ssr: false }
);

const CalciteAction = dynamic(
  () =>
    import("@esri/calcite-components-react").then(
      (mod) => mod.CalciteAction
    ),
  { ssr: false }
);

import { EVENT_SUBLAYERS_TITLES, LAYERS_TITLES, RAILWAY_SUBLAYERS_TITLES, RIA_SUBLAYERS_TITLES, ROADSIDE_SUBLAYERS_TITLES, TRANSPORT_SUBLAYERS_TITLES, useMapContext } from "@/features/imap";
import { ViewUiPortal } from "../ViewUiPortal";

const buttonStyle: CSSProperties = {
  height: "32px",
  width: "32px"
};

const mobileButtonStyle: CSSProperties = {
  height: "48px",
  width: "48px"
};

const getLayerTitle = (item: __esri.ListItem, t: (key: string) => string) => {
  switch (item.title) {
    case LAYERS_TITLES.Event:
      return t("common.events");
    case LAYERS_TITLES.Roadside:
      return t("common.roadside");
    case LAYERS_TITLES.Road:
      return t("common.road");
    case LAYERS_TITLES.Railway:
      return t("common.railway");
    case LAYERS_TITLES.Transport:
      return t("common.transport");
    default:
      return item.title;
  }
};

const getSublayerTitle = (item: __esri.ListItem, t: (key: string) => string) => {
  switch (item.title) {
    case TRANSPORT_SUBLAYERS_TITLES.Stops:
      return t("sublayers.stops");
    case TRANSPORT_SUBLAYERS_TITLES.Routes:
      return t("sublayers.routes");
    case EVENT_SUBLAYERS_TITLES.Events:
      return t("sublayers.events");
    case EVENT_SUBLAYERS_TITLES.EventsLines:
      return t("sublayers.eventsLines");
    case EVENT_SUBLAYERS_TITLES.EventsZones:
      return t("sublayers.eventsZones");
    case ROADSIDE_SUBLAYERS_TITLES.FuelAndChargingStations:
      return t("sublayers.fuelAndChargingStations");
    case ROADSIDE_SUBLAYERS_TITLES.Parkings:
      return t("sublayers.parkings");
    case ROADSIDE_SUBLAYERS_TITLES.RestAndServiceAreas:
      return t("sublayers.restAndServiceAreas");
    case ROADSIDE_SUBLAYERS_TITLES.InfrastructureFacilities:
      return t("sublayers.infrastructureFacilities");
    case ROADSIDE_SUBLAYERS_TITLES.TollPurchasePoints:
      return t("sublayers.tollPurchasePoints");
    case ROADSIDE_SUBLAYERS_TITLES.OtherRoadsideObjects:
      return t("sublayers.otherRoadsideObjects");
    case ROADSIDE_SUBLAYERS_TITLES.CyclingNetwork:
      return t("sublayers.cyclingNetwork");
    case ROADSIDE_SUBLAYERS_TITLES.ParkingsLines:
      return t("sublayers.parkingsLines");
    case ROADSIDE_SUBLAYERS_TITLES.RestAndServiceAreasLines:
      return t("sublayers.restAndServiceAreasLines");
    case ROADSIDE_SUBLAYERS_TITLES.InfrastructureFacilitiesLines:
      return t("sublayers.infrastructureFacilitiesLines");
    case ROADSIDE_SUBLAYERS_TITLES.OtherRoadsideObjectsLines:
      return t("sublayers.otherRoadsideObjectsLines");
    case ROADSIDE_SUBLAYERS_TITLES.PaidParkingZones:
      return t("sublayers.paidParkingZones");
    case ROADSIDE_SUBLAYERS_TITLES.FuelAndChargingStationsZones:
      return t("sublayers.fuelAndChargingStationsZones");
    case ROADSIDE_SUBLAYERS_TITLES.ParkingsZones:
      return t("sublayers.parkingsZones");
    case ROADSIDE_SUBLAYERS_TITLES.RestAndServiceAreasZones:
      return t("sublayers.restAndServiceAreasZones");
    case ROADSIDE_SUBLAYERS_TITLES.InfrastructureFacilitiesZones:
      return t("sublayers.infrastructureFacilitiesZones");
    case ROADSIDE_SUBLAYERS_TITLES.OtherRoadsideObjectsZones:
      return t("sublayers.otherRoadsideObjectsZones");
    case RIA_SUBLAYERS_TITLES.BridgesRia:
      return t("sublayers.bridgesRia");
    case RIA_SUBLAYERS_TITLES.RoadNetwork:
      return t("sublayers.roadNetwork");
    case RIA_SUBLAYERS_TITLES.Roads:
      return t("sublayers.roads");
    case RIA_SUBLAYERS_TITLES.ParallelTransverseInfrastructure:
      return t("sublayers.parallelTransverseInfrastructure");
    case RAILWAY_SUBLAYERS_TITLES.Stations:
      return t("sublayers.stations");
    case RAILWAY_SUBLAYERS_TITLES.Crossings:
      return t("sublayers.crossings");
    case RAILWAY_SUBLAYERS_TITLES.Culverts:
      return t("sublayers.culverts");
    case RAILWAY_SUBLAYERS_TITLES.LevelCrossings:
      return t("sublayers.levelCrossings");
    case RAILWAY_SUBLAYERS_TITLES.Tunnels:
      return t("sublayers.tunnels");
    case RAILWAY_SUBLAYERS_TITLES.Bridges:
      return t("sublayers.bridges");
    case RAILWAY_SUBLAYERS_TITLES.Tracks:
      return t("sublayers.tracks");
    case RAILWAY_SUBLAYERS_TITLES.RetainingWalls:
      return t("sublayers.retainingWalls");
    case RAILWAY_SUBLAYERS_TITLES.RailwayLines:
      return t("sublayers.railwayLines");
    case RAILWAY_SUBLAYERS_TITLES.Interstations:
      return t("sublayers.interstations");
    default:
      return item.title;
  }
};

export function LayerList() {
  const { view, getGraphicsLayer, isMobile } = useMapContext();
  const t = useTranslations("esrimap");
  const [expanded, setExpanded] = useState(false);
  const layerListRef = useRef<any>(null);

  useEffect(() => {
    if (!view) return;
    if (!layerListRef.current) return;
    layerListRef.current.view = view;
  }, [view, expanded]);

  useEffect(() => {
    if (!view) return;
    let popupSelectedWatch: __esri.WatchHandle | null = null;
    let popupVisibleWatch: __esri.WatchHandle | null = null;

    (async () => {
      const { watch } = (await import("@arcgis/core/core/reactiveUtils"));
      popupSelectedWatch = watch(
        () => view.popup?.viewModel?.selectedFeature,
        (selectedFeature) => {
          if (selectedFeature) {
            setExpanded(false);
          }
        }
      );

      popupVisibleWatch = watch(
        () => view!.popup!.visible,
        (visible) => {
          if (!visible) {
            getGraphicsLayer()!.removeAll();
          }
        }
      );
    })();

    return () => {
      popupSelectedWatch?.remove?.();
      popupVisibleWatch?.remove?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const handleClick = () => {
    const exp = expanded;
    setExpanded(!exp);
  };

  return (
    <ViewUiPortal view={view} position={"bottom-left" as __esri.UIAddPosition} id="layerlist-container">
      <CalciteAction
        scale={!isMobile ? "s" : "m"}
        icon={expanded ? "chevrons-right" : "layers"}
        title={expanded ? t("buttons.layerList.collapseTooltip") : t("buttons.layerList.expandTooltip")}
        style={!isMobile ? buttonStyle : mobileButtonStyle}
        onClick={handleClick}
      >
      </CalciteAction>
      <ArcgisLayerList
        headingLevel={1}
        showErrors={true}
        closed={expanded ? false : true}
        filterPredicate={(item) => {
          if (item!.layer!.type === "graphics") {
            return false;
          }
          if ((item!.layer!.parent as __esri.MapImageLayer)!.title === LAYERS_TITLES.Transport && item!.layer!.id === 13) {
            return false;
          }
          return true;
        }}
        listItemCreatedFunction={(event) => {
          const item = event.item;
          if (item!.layer!.type != "graphics" && item!.layer!.type != "map-image") {
            item.panel = {
              content: "legend",
              open: false
            };
          }
          item.title = getLayerTitle(item, t);
          for (const sl of item.children) {
            sl.title = getSublayerTitle(sl, t);
          }
        }}
        ref={layerListRef}
      ></ArcgisLayerList>
    </ViewUiPortal>
  );
}
"use client";

import dynamic from "next/dynamic";
import { useRoutingContext } from "@/features/map";
import { EntityDetailsPanel } from "./components/EntityDetailsPanel";
import { UnifiedRouteControls } from "./components/UnifiedRouteControls";
import { LayerControls } from "./components/LayerControls";

// Dynamic import to prevent SSR issues with ArcGIS SDK
const MapContainer = dynamic(
  () =>
    import("./components/MapContainer/MapContainer").then(
      (mod) => mod.MapContainer
    ),
  {
    ssr: false,
  }
);

function MapPageContent() {
  const {
    setStartLocation,
    setEndLocation,
    selectedStop,
    selectedVehicle,
    mapClickMode,
  } = useRoutingContext();

  const handleMapClick = (latitude: number, longitude: number) => {
    if (mapClickMode === 'start') {
      setStartLocation({ latitude, longitude });
    } else if (mapClickMode === 'end') {
      setEndLocation({ latitude, longitude });
    }
  };

  const hasEntityDetails = selectedStop !== null || selectedVehicle !== null;

  return (
    <div className="relative flex-1 w-full">
      <MapContainer onMapClick={handleMapClick} />
      <LayerControls />
      <UnifiedRouteControls />
      <div className="pointer-events-none absolute inset-0">
        {hasEntityDetails && <EntityDetailsPanel />}
      </div>
    </div>
  );
}

export function MapPage() {
  return <MapPageContent />;
}

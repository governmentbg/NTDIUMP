"use client";

import { useTranslations } from "next-intl";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { EntitySheet } from "@/shared/components";
import { StopDetailsView } from "./StopDetailsView";
import { VehicleDetailsView } from "./VehicleDetailsView";

export function EntityDetailsPanel() {
  const t = useTranslations("map");
  const { selectedStop, setSelectedStop, selectedVehicle, setSelectedVehicle } = useRoutingContext();

  const hasSelection = selectedStop !== null || selectedVehicle !== null;

  const handleClose = () => {
    setSelectedStop(null);
    setSelectedVehicle(null);
  };

  const title = selectedStop
    ? selectedStop.name
    : selectedVehicle?.label || selectedVehicle?.vehicleId || "Vehicle";

  return (
    <EntitySheet open={hasSelection} onClose={handleClose} title={title}>
      {selectedStop && <StopDetailsView stop={selectedStop} />}
      {selectedVehicle && <VehicleDetailsView vehicle={selectedVehicle} />}
    </EntitySheet>
  );
}

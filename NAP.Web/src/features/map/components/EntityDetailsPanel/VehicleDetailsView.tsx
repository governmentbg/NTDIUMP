"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ScrollArea, Spinner } from "@/shared/components";
import { fetchTripStopTimes } from "../../services/vehicleApi";
import { useRoutingContext } from "../../contexts/RoutingContext";
import type { StopTimeInfo, VehicleWithTrip } from "../../types/vehicle.types";
import { getScheduleDeviationColor, formatScheduleDeviation } from "@/shared/constants";
import { centerMapOnEntity } from "../../utils/mapCentering";

interface VehicleDetailsViewProps {
  vehicle: VehicleWithTrip;
}

export function VehicleDetailsView({ vehicle }: VehicleDetailsViewProps) {
  const t = useTranslations("map.vehicles");
  const { mapView, setHoveredStopId } = useRoutingContext();
  const [stopTimes, setStopTimes] = useState<StopTimeInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!vehicle.tripId) {
      setStopTimes([]);
      return;
    }

    const loadStopTimes = async () => {
      setLoading(true);
      try {
        const times = await fetchTripStopTimes(vehicle.tripId!);
        setStopTimes(times);
      } catch (error) {
        console.error("Failed to fetch stop times:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStopTimes();
  }, [vehicle.tripId]);

  const formatArrivalTime = (serviceDay: number, secondsSinceMidnight: number) => {
    const timestamp = serviceDay + secondsSinceMidnight;
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  };

  const handleStopHover = async (stopId: string, stopLat: number, stopLon: number) => {
    setHoveredStopId(stopId);
    if (!mapView) return;

    try {
      await centerMapOnEntity(mapView, stopLon, stopLat, {
        duration: 500,
      });
    } catch (error) {
      console.error("Error centering on stop:", error);
    }
  };

  const handleStopLeave = () => {
    setHoveredStopId(null);
  };

  return (
    <div className="space-y-3">
      {vehicle.routeId && (
        <p className="text-sm text-muted-foreground">
          {t("route")}: {vehicle.routeId}
        </p>
      )}

      {loading && (
        <Spinner label="Loading vehicle details..." centered={false} />
      )}

      {!loading && (
        <ScrollArea className="h-[calc(60vh-180px)]">
          <div className="space-y-3 pr-3">
            <h3 className="font-semibold text-sm">{t("remainingStops")}</h3>
            {stopTimes.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noRemainingStops")}</p>
            ) : (
              <div className="space-y-2">
                {stopTimes.map((stopTime, idx) => (
                  <div
                    key={idx}
                    className="border rounded p-3 cursor-pointer hover:bg-accent transition-colors"
                    onMouseEnter={() => handleStopHover(stopTime.stopId, stopTime.stopLat, stopTime.stopLon)}
                    onMouseLeave={handleStopLeave}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm">{stopTime.stopName}</p>
                        {stopTime.headsign && (
                          <p className="text-xs text-muted-foreground">
                            {stopTime.headsign}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold text-sm ${!stopTime.realtime ? "text-muted-foreground" : ""}`}>
                          {formatArrivalTime(stopTime.serviceDay, stopTime.realtime ? stopTime.realtimeArrival : stopTime.scheduledArrival)}
                        </p>
                        <p
                          className={`text-xs ${getScheduleDeviationColor(
                            stopTime.arrivalDelay,
                            stopTime.realtime ? "UPDATED" : "SCHEDULED"
                          )}`}
                        >
                          {formatScheduleDeviation(
                            stopTime.realtime ? stopTime.arrivalDelay : null,
                            (key: string) => t(key)
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

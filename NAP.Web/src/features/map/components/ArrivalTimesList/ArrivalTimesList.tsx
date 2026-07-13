"use client";

import { useTranslations } from "next-intl";
import { Radio } from "lucide-react";
import type { StopTime } from "../../types/transit.types";
import { getScheduleDeviationColor, formatScheduleDeviation } from "@/shared/constants";

interface ArrivalTimesListProps {
  stoptimes: StopTime[];
  limit?: number;
  headsign?: string | null;
  routeColor?: string | null;
}

export function ArrivalTimesList({
  stoptimes,
  limit = 3,
  headsign,
}: ArrivalTimesListProps) {
  const t = useTranslations("map.stops");

  // Filter to only upcoming departures
  const now = Date.now();
  const upcomingTimes = stoptimes
    .filter((st) => {
      const departureTime = (st.serviceDay + st.realtimeDeparture) * 1000;
      return departureTime > now;
    })
    .sort((a, b) => {
      const timeA = (a.serviceDay + a.realtimeDeparture) * 1000;
      const timeB = (b.serviceDay + b.realtimeDeparture) * 1000;
      return timeA - timeB;
    });

  const limitedTimes = upcomingTimes.slice(0, limit);

  if (limitedTimes.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">{t("noArrivals")}</p>
    );
  }

  const formatTime = (serviceDay: number, departure: number): string => {
    const departureTime = new Date((serviceDay + departure) * 1000);
    const hours = departureTime.getHours().toString().padStart(2, "0");
    const minutes = departureTime.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  return (
    <div className="space-y-1">
      {headsign && (
        <p className="text-xs font-medium text-muted-foreground">
          → {headsign}
        </p>
      )}
      <div className="space-y-1">
        {limitedTimes.map((stoptime, index) => {
          const timeStr = formatTime(stoptime.serviceDay, stoptime.realtimeDeparture);

          return (
            <div
              key={index}
              className="flex items-center justify-between text-xs p-1.5 bg-muted/50 rounded"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium font-mono">{timeStr}</span>
                {stoptime.realtimeState === "UPDATED" && (
                  <Radio className="h-3 w-3 text-primary animate-pulse-live" />
                )}
              </div>
              <span
                className={`text-xs font-medium ${getScheduleDeviationColor(stoptime.departureDelay, stoptime.realtimeState)}`}
              >
                {formatScheduleDeviation(stoptime.departureDelay, (key: string) => t(key))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

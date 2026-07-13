"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Radio } from "lucide-react";
import { ScrollArea, Spinner } from "@/shared/components";
import { fetchStopArrivals, fetchCombinedStopArrivals } from "../../services/transitApi";
import type { StopPattern } from "../../types/transit.types";
import { getScheduleDeviationColor, formatScheduleDeviation } from "@/shared/constants";

interface LineScheduleViewProps {
  stopIds: string[];
  routeId: string;
}

export function LineScheduleView({ stopIds, routeId }: LineScheduleViewProps) {
  const t = useTranslations("map.stops");
  const [patterns, setPatterns] = useState<StopPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSchedule = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = stopIds.length > 1
          ? await fetchCombinedStopArrivals(stopIds, 100, routeId)
          : await fetchStopArrivals(stopIds[0], 100, routeId);

        setPatterns(data.stop.stoptimesForPatterns);
      } catch (err) {
        console.error("Error loading schedule:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load schedule"
        );
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [stopIds, routeId]);

  const formatTime = (serviceDay: number, departure: number): string => {
    // serviceDay is Unix timestamp of service day start (midnight)
    // departure is seconds since midnight
    const departureTime = new Date((serviceDay + departure) * 1000);

    const hours = departureTime.getHours().toString().padStart(2, "0");
    const minutes = departureTime.getMinutes().toString().padStart(2, "0");

    return `${hours}:${minutes}`;
  };

  if (loading) {
    return <Spinner label="Loading schedule..." centered={false} />;
  }

  if (error) {
    return (
      <div className="p-4 text-destructive border border-destructive rounded">
        {error}
      </div>
    );
  }

  if (patterns.length === 0) {
    return (
      <p className="text-center text-muted-foreground p-8">
        {t("noSchedule")}
      </p>
    );
  }

  // Flatten all stoptimes from all patterns
  const allStoptimes = patterns.flatMap((pattern) =>
    pattern.stoptimes.map((st) => ({
      ...st,
      headsign: st.headsign || pattern.pattern.headsign || "",
    }))
  );

  // Sort all stoptimes chronologically
  const sortedStoptimes = allStoptimes.sort((a, b) => {
    const timeA = (a.serviceDay + a.scheduledDeparture) * 1000;
    const timeB = (b.serviceDay + b.scheduledDeparture) * 1000;
    return timeA - timeB;
  });

  return (
    <ScrollArea className="h-[50vh]">
      <div className="space-y-2">
        {sortedStoptimes.map((stoptime, index) => {
          const hasRealtime = stoptime.realtimeState === "UPDATED";

          return (
            <div
              key={index}
              className={`flex items-center justify-between p-2 rounded text-sm ${
                hasRealtime
                  ? "bg-primary/10 border border-primary"
                  : "bg-muted/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium">
                  {formatTime(
                    stoptime.serviceDay,
                    stoptime.realtimeDeparture
                  )}
                </span>
                {stoptime.headsign && (
                  <span className="text-xs text-muted-foreground">
                    → {stoptime.headsign}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs ${getScheduleDeviationColor(stoptime.departureDelay, stoptime.realtimeState)}`}
                >
                  {formatScheduleDeviation(stoptime.departureDelay, (key: string) => t(key))}
                </span>
                {stoptime.realtimeState === "UPDATED" && (
                  <Radio className="h-3 w-3 text-primary animate-pulse-live" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}

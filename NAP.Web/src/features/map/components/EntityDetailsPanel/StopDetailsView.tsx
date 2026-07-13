"use client";

import { useEffect, useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { Calendar, ArrowLeft, ChevronRight } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Badge,
  Spinner,
} from "@/shared/components";
import { useRoutingContext } from "../../contexts/RoutingContext";
import { fetchCombinedStopDetails, fetchCombinedStopArrivals, fetchStopDetails, fetchStopArrivals } from "../../services/transitApi";
import type { StopWithRoutes, StopPattern, Stop } from "../../types/transit.types";
import { ArrivalTimesList } from "../ArrivalTimesList";
import { LineScheduleView } from "../LineScheduleView";
import { getModePrefix } from "../../utils/formatting";
import { getModeColorHex } from "../../constants";

interface StopDetailsViewProps {
  stop: Stop;
}

export function StopDetailsView({ stop }: StopDetailsViewProps) {
  const t = useTranslations("map.stops");
  const { selectedRouteId, setSelectedRouteId, setIncomingVehicleTripIds } = useRoutingContext();
  const [stopDetails, setStopDetails] = useState<StopWithRoutes | null>(null);
  const [patterns, setPatterns] = useState<StopPattern[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const colocatedStopsRef = useRef<Stop[]>([]);

  useEffect(() => {
    const loadStopData = async () => {
      setLoading(true);
      setError(null);
      setIncomingVehicleTripIds([]); // Clear previous trip IDs

      try {
        const stopIds: string[] = (stop as any)._colocatedStopIds || [stop.gtfsId];
        colocatedStopsRef.current = stopIds.map(id => ({ ...stop, gtfsId: id }));

        const details = stopIds.length > 1
          ? await fetchCombinedStopDetails(stopIds)
          : await fetchStopDetails(stop.gtfsId);
        setStopDetails(details);

        const arrivalsData = stopIds.length > 1
          ? await fetchCombinedStopArrivals(stopIds, 20)
          : await fetchStopArrivals(stop.gtfsId, 20);

        setPatterns(arrivalsData.stop.stoptimesForPatterns);

        // Extract trip IDs from ALL arrivals for vehicle highlighting
        const allStoptimes = arrivalsData.stop.stoptimesForPatterns.flatMap(pattern => pattern.stoptimes);
        const tripIds = allStoptimes
          .map(stoptime => stoptime.trip?.gtfsId)
          .filter((id): id is string => id !== null && id !== undefined);

        const uniqueTripIds = Array.from(new Set(tripIds));
        setIncomingVehicleTripIds(uniqueTripIds);
      } catch (err) {
        console.error("Error loading stop data:", err);
        setError(err instanceof Error ? err.message : "Failed to load stop data");
      } finally {
        setLoading(false);
      }
    };

    loadStopData();

    // Cleanup: clear incoming vehicle trip IDs when component unmounts
    return () => {
      setIncomingVehicleTripIds([]);
    };
  }, [stop, setIncomingVehicleTripIds]);

  const handleBackToOverview = () => {
    setSelectedRouteId(null);
  };

  // If a route is selected, show full schedule view
  if (selectedRouteId) {
    return (
      <div className="space-y-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handleBackToOverview}
          className="w-full bg-map-button hover:bg-map-button/90 text-map-button-foreground border-0"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToStop")}
        </Button>
        <div className="text-sm font-semibold flex items-center gap-2 mb-2">
          <Calendar className="h-4 w-4" />
          {t("fullSchedule")}
        </div>
        <LineScheduleView
          stopIds={(stop as any)._colocatedStopIds || [stop.gtfsId]}
          routeId={selectedRouteId}
        />
      </div>
    );
  }

  // Otherwise show stop overview with routes and next arrivals
  return (
    <div className="space-y-3">
      {stop.code && (
        <p className="text-sm text-muted-foreground">
          {t("stopCode")}: {stop.code}
        </p>
      )}

      {loading && (
        <Spinner label="Loading stop details..." centered={false} />
      )}

      {error && (
        <div className="p-4 text-destructive border border-destructive rounded">
          {error}
        </div>
      )}

      {!loading && !error && stopDetails && (
        <div className="space-y-4">
          {stopDetails.routes.length === 0 && (
            <p className="text-center text-muted-foreground p-8">
              {t("noRoutes")}
            </p>
          )}
          {stopDetails.routes.map((route) => (
            <Card
              key={route.gtfsId}
              className="transition-all hover:border-primary hover:shadow-md"
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Badge
                      className="text-base px-3 py-1 text-white border-0 flex-shrink-0"
                      style={{ backgroundColor: getModeColorHex(route.mode) }}
                    >
                      {getModePrefix(route.mode)}{route.shortName}
                    </Badge>
                    {route.longName && (
                      <span className="text-sm font-medium leading-relaxed break-words flex-1">
                        {route.longName}
                      </span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedRouteId(route.gtfsId)}
                    className="gap-2 w-full bg-map-button hover:bg-map-button/90 text-map-button-foreground border-0"
                  >
                    {t("viewSchedule")}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                    {t("nextArrivals")}
                  </p>
                  {patterns.filter(
                    (p) => p.pattern.route.gtfsId === route.gtfsId
                  ).length > 0 ? (
                    patterns
                      .filter(
                        (p) => p.pattern.route.gtfsId === route.gtfsId
                      )
                      .map((pattern, idx) => (
                        <ArrivalTimesList
                          key={idx}
                          stoptimes={pattern.stoptimes}
                          limit={3}
                          headsign={pattern.pattern.headsign}
                          routeColor={route.color}
                        />
                      ))
                  ) : (
                    <p className="text-xs text-muted-foreground p-2 bg-muted/50 rounded">
                      {t("noArrivals")}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

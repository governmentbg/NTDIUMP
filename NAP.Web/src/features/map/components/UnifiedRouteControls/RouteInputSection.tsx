"use client";

import { useTranslations } from "next-intl";
import { X, Loader2, Check, Route } from "lucide-react";
import { useRoutingContext, planRoute, type PeliasSearchResult } from "@/features/map";
import { AddressSearchInput } from "../AddressSearchInput/AddressSearchInput";
import { DateTimeSelector } from "../DateTimeSelector";
import { Button } from "@/shared/components";

export function RouteInputSection() {
  const t = useTranslations("map.routing");
  const {
    startLocation,
    endLocation,
    originStop,
    destinationStop,
    setStartLocation,
    setEndLocation,
    allItineraries,
    setAllItineraries,
    setSelectedItineraryIndex,
    setLoading,
    setError,
    loading,
    error,
    timeMode,
    selectedDate,
    selectedTime,
    mapClickMode,
    setMapClickMode,
    clearRoute,
  } = useRoutingContext();

  const hasStart = startLocation || originStop;
  const hasEnd = endLocation || destinationStop;
  const startName = originStop?.name || startLocation?.name || null;
  const endName = destinationStop?.name || endLocation?.name || null;

  const handleStartAddressSelect = (result: PeliasSearchResult) => {
    setStartLocation({
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.label,
    });
  };

  const handleEndAddressSelect = (result: PeliasSearchResult) => {
    setEndLocation({
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.label,
    });
  };

  const handleCalculateRoute = async () => {
    // Determine origin coordinates (prefer originStop over startLocation)
    const fromLat = originStop ? originStop.lat : startLocation?.latitude;
    const fromLon = originStop ? originStop.lon : startLocation?.longitude;

    // Determine destination coordinates (prefer destinationStop over endLocation)
    const toLat = destinationStop ? destinationStop.lat : endLocation?.latitude;
    const toLon = destinationStop ? destinationStop.lon : endLocation?.longitude;

    if (!fromLat || !fromLon || !toLat || !toLon) {
      setError(t("selectBothLocations"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create time options if user selected a time
      const timeOptions = timeMode !== 'now' && selectedDate && selectedTime
        ? { mode: timeMode, date: selectedDate, time: selectedTime }
        : undefined;

      const response = await planRoute(
        {
          latitude: fromLat,
          longitude: fromLon,
        },
        { latitude: toLat, longitude: toLon },
        timeOptions
      );

      if (response.plan?.itineraries && response.plan.itineraries.length > 0) {
        setAllItineraries(response.plan.itineraries);
        setSelectedItineraryIndex(0);
      } else {
        setError(t("noRoutes"));
        setAllItineraries([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("failedToCalculate"));
      setAllItineraries([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Two-step progress bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          {/* Step 1: Start */}
          <button
            onClick={() => {
              if (hasStart) {
                setStartLocation(null);
              }
              setMapClickMode('start');
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-all ${
              hasStart
                ? 'border-success bg-success/10'
                : mapClickMode === 'start'
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                  : 'border-muted hover:border-muted-foreground/30'
            }`}
          >
            <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
              hasStart ? 'bg-success text-white' : 'bg-muted'
            }`}>
              {hasStart ? (
                <Check className="h-4 w-4" />
              ) : (
                <span className="text-xs font-semibold">1</span>
              )}
            </div>
            <span className={`text-sm font-medium ${hasStart ? 'text-success' : 'text-muted-foreground'}`}>
              {t("stepStart")}
            </span>
            {hasStart && (
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground shrink-0" />
            )}
          </button>

          {/* Connector */}
          <div className={`w-4 h-0.5 shrink-0 ${hasStart ? 'bg-success' : 'bg-muted'}`} />

          {/* Step 2: Finish */}
          <button
            onClick={() => {
              if (hasEnd) {
                setEndLocation(null);
              }
              setMapClickMode('end');
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-all ${
              hasEnd
                ? 'border-error bg-error/10'
                : mapClickMode === 'end'
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                  : 'border-muted hover:border-muted-foreground/30'
            }`}
          >
            <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
              hasEnd ? 'bg-error text-white' : 'bg-muted'
            }`}>
              {hasEnd ? (
                <Check className="h-4 w-4" />
              ) : (
                <span className="text-xs font-semibold">2</span>
              )}
            </div>
            <span className={`text-sm font-medium ${hasEnd ? 'text-error' : 'text-muted-foreground'}`}>
              {t("stepEnd")}
            </span>
            {hasEnd && (
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground shrink-0" />
            )}
          </button>
        </div>

        {/* Location names displayed outside containers */}
        {(startName || endName) && (
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <div className="flex-1 min-w-0 truncate">
              {startName && <span className="text-success">{startName}</span>}
            </div>
            <div className="w-4 shrink-0" />
            <div className="flex-1 min-w-0 truncate text-right">
              {endName && <span className="text-error">{endName}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Address search inputs - always show start search until start is set, then show end search */}
      <div className="space-y-2">
        {!hasStart && (
          <AddressSearchInput
            placeholder={t("searchStart")}
            onSelect={handleStartAddressSelect}
          />
        )}
        {hasStart && !hasEnd && (
          <AddressSearchInput
            placeholder={t("searchEnd")}
            onSelect={handleEndAddressSelect}
          />
        )}
      </div>

      {hasStart && hasEnd && (
        <>
          <DateTimeSelector />

          {error && (
            <div className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}

          <Button
            onClick={handleCalculateRoute}
            disabled={loading}
            className="w-full h-10 text-sm bg-amber-400 hover:bg-amber-500 text-primary-dark font-semibold"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin shrink-0" />
            ) : (
              <Route className="h-4 w-4 mr-2 shrink-0" />
            )}
            {loading ? t("calculating") : t("calculateRoute")}
          </Button>
        </>
      )}

      {hasStart && (
        <Button
          onClick={clearRoute}
          variant="outline"
          className="w-full h-9 flex items-center justify-center gap-2"
        >
          <X className="h-4 w-4" />
          {t("clearRoute")}
        </Button>
      )}
    </div>
  );
}

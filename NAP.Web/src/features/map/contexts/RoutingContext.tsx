"use client";

import React, { createContext, useContext, useState, useMemo, useRef, useCallback, ReactNode, useEffect } from "react";
import type { Itinerary, Coordinates, TimeSelectionMode } from "@/features/map";
import type { Stop } from "../types/transit.types";
import type { VehicleWithTrip, VehicleMode } from "../types/vehicle.types";

export type MapClickMode = 'start' | 'end' | null;

interface RoutingContextType {
  startLocation: Coordinates | null;
  endLocation: Coordinates | null;
  originStop: Stop | null;
  destinationStop: Stop | null;
  allItineraries: Itinerary[];
  selectedItinerary: Itinerary | null;
  selectedItineraryIndex: number;
  highlightedLegIndex: number | null;
  tripIdsForVehicleFilter: string[] | null;
  routeIdsForVehicleFilter: string[] | null;
  loading: boolean;
  error: string | null;
  basemapStyle: string;
  locale: string;
  stopsLayerVisible: boolean;
  selectedStop: Stop | null;
  selectedRouteId: string | null;
  vehiclesLayerVisible: boolean;
  selectedVehicle: VehicleWithTrip | null;
  vehicleModeFilter: VehicleMode[] | null;
  mapView: any | null;
  hoveredStopId: string | null;
  timeMode: TimeSelectionMode;
  selectedDate: Date | undefined;
  selectedTime: string;
  effectiveDateTime: Date | null;
  incomingVehicleTripIds: string[];
  mapClickMode: MapClickMode;
  setStartLocation: (location: Coordinates | null) => void;
  setEndLocation: (location: Coordinates | null) => void;
  setOriginStop: (stop: Stop | null) => void;
  setDestinationStop: (stop: Stop | null) => void;
  setAllItineraries: (itineraries: Itinerary[]) => void;
  setSelectedItineraryIndex: (index: number) => void;
  setHighlightedLegIndex: (index: number | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setBasemapStyle: (style: string) => void;
  setStopsLayerVisible: (visible: boolean) => void;
  setSelectedStop: (stop: Stop | null) => void;
  setSelectedRouteId: (routeId: string | null) => void;
  setVehiclesLayerVisible: (visible: boolean) => void;
  setSelectedVehicle: (vehicle: VehicleWithTrip | null) => void;
  setVehicleModeFilter: (modes: VehicleMode[] | null) => void;
  setMapView: (view: any | null) => void;
  setHoveredStopId: (stopId: string | null) => void;
  setTimeMode: (mode: TimeSelectionMode) => void;
  setSelectedDate: (date: Date | undefined) => void;
  setSelectedTime: (time: string) => void;
  setIncomingVehicleTripIds: (tripIds: string[]) => void;
  setMapClickMode: (mode: MapClickMode) => void;
  clearRoute: () => void;
  toggleBasemap: () => void;
  setToggleBasemapHandler: (handler: (() => void) | null) => void;
}

const RoutingContext = createContext<RoutingContextType | undefined>(undefined);

export function RoutingProvider({
  children,
  locale,
}: {
  children: ReactNode;
  locale: string;
}) {
  const [startLocation, setStartLocation] = useState<Coordinates | null>(null);
  const [endLocation, setEndLocation] = useState<Coordinates | null>(null);
  const [originStop, setOriginStop] = useState<Stop | null>(null);
  const [destinationStop, setDestinationStop] = useState<Stop | null>(null);
  const [allItineraries, setAllItineraries] = useState<Itinerary[]>([]);
  const [selectedItineraryIndex, setSelectedItineraryIndex] = useState(0);
  const [highlightedLegIndex, setHighlightedLegIndex] = useState<number | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [basemapStyle, setBasemapStyle] = useState<string>("osm");
  const [stopsLayerVisible, setStopsLayerVisible] = useState(false);
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [vehiclesLayerVisible, setVehiclesLayerVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleWithTrip | null>(null);
  const [vehicleModeFilter, setVehicleModeFilter] = useState<VehicleMode[] | null>(null);
  const [mapView, setMapView] = useState<any | null>(null);
  const [hoveredStopId, setHoveredStopId] = useState<string | null>(null);
  const [incomingVehicleTripIds, setIncomingVehicleTripIds] = useState<string[]>([]);
  const [mapClickMode, setMapClickMode] = useState<MapClickMode>('start');

  // Basemap toggle handler - set by MapContainer when it initializes the toggle VM
  const toggleBasemapHandlerRef = useRef<(() => void) | null>(null);

  const setToggleBasemapHandler = useCallback((handler: (() => void) | null) => {
    toggleBasemapHandlerRef.current = handler;
  }, []);

  const toggleBasemap = useCallback(() => {
    toggleBasemapHandlerRef.current?.();
  }, []);

  // Time selection state
  const [timeMode, setTimeMode] = useState<TimeSelectionMode>('now');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const getCurrentTime = () => {
    const now = new Date();
    // Add 5 minutes buffer to prevent immediate validation errors
    now.setMinutes(now.getMinutes() + 5);
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };
  const [selectedTime, setSelectedTime] = useState<string>(getCurrentTime());

  const selectedItinerary =
    allItineraries.length > 0 ? allItineraries[selectedItineraryIndex] : null;

  const tripIdsForVehicleFilter = useMemo(() => {
    if (!selectedItinerary) return null;
    const tripIds = selectedItinerary.legs
      .filter(leg => leg.trip?.gtfsId)
      .map(leg => leg.trip!.gtfsId);
    const uniqueTripIds = tripIds.length > 0 ? Array.from(new Set(tripIds)) : null;
    return uniqueTripIds;
  }, [selectedItinerary]);

  const routeIdsForVehicleFilter = useMemo(() => {
    if (!selectedItinerary) return null;
    const routeIds = selectedItinerary.legs
      .filter((leg): leg is typeof leg & { route: { gtfsId: string } } => !!leg.route?.gtfsId)
      .map(leg => leg.route.gtfsId);
    const uniqueRouteIds = routeIds.length > 0 ? Array.from(new Set(routeIds)) : null;
    return uniqueRouteIds;
  }, [selectedItinerary]);

  const effectiveDateTime = useMemo(() => {
    if (timeMode === 'now' || !selectedDate || !selectedTime) {
      return null;
    }
    const [hours, minutes] = selectedTime.split(':').map(Number);
    const dateTime = new Date(selectedDate);
    dateTime.setHours(hours, minutes, 0, 0);
    return dateTime;
  }, [timeMode, selectedDate, selectedTime]);

  // Auto-advance map click mode based on selection state
  useEffect(() => {
    const hasStart = startLocation || originStop;
    const hasEnd = endLocation || destinationStop;

    if (!hasStart && !hasEnd) {
      setMapClickMode('start');
    } else if (hasStart && !hasEnd) {
      setMapClickMode('end');
    } else if (hasStart && hasEnd) {
      setMapClickMode(null);
    }
  }, [startLocation, originStop, endLocation, destinationStop]);

  const clearRoute = () => {
    setStartLocation(null);
    setEndLocation(null);
    setOriginStop(null);
    setDestinationStop(null);
    setAllItineraries([]);
    setSelectedItineraryIndex(0);
    setHighlightedLegIndex(null);
    setError(null);
    setTimeMode('now');
    setSelectedDate(undefined);
    setSelectedTime(getCurrentTime());
    setMapClickMode('start');
  };

  return (
    <RoutingContext.Provider
      value={{
        startLocation,
        endLocation,
        originStop,
        destinationStop,
        allItineraries,
        selectedItinerary,
        selectedItineraryIndex,
        highlightedLegIndex,
        tripIdsForVehicleFilter,
        routeIdsForVehicleFilter,
        loading,
        error,
        basemapStyle,
        locale,
        stopsLayerVisible,
        selectedStop,
        selectedRouteId,
        vehiclesLayerVisible,
        selectedVehicle,
        vehicleModeFilter,
        mapView,
        hoveredStopId,
        timeMode,
        selectedDate,
        selectedTime,
        effectiveDateTime,
        incomingVehicleTripIds,
        mapClickMode,
        setStartLocation,
        setEndLocation,
        setOriginStop,
        setDestinationStop,
        setAllItineraries,
        setSelectedItineraryIndex,
        setHighlightedLegIndex,
        setLoading,
        setError,
        setBasemapStyle,
        setStopsLayerVisible,
        setSelectedStop,
        setSelectedRouteId,
        setVehiclesLayerVisible,
        setSelectedVehicle,
        setVehicleModeFilter,
        setMapView,
        setHoveredStopId,
        setTimeMode,
        setSelectedDate,
        setSelectedTime,
        setIncomingVehicleTripIds,
        setMapClickMode,
        clearRoute,
        toggleBasemap,
        setToggleBasemapHandler,
      }}
    >
      {children}
    </RoutingContext.Provider>
  );
}

export function useRoutingContext() {
  const context = useContext(RoutingContext);
  if (context === undefined) {
    throw new Error("useRoutingContext must be used within a RoutingProvider");
  }
  return context;
}

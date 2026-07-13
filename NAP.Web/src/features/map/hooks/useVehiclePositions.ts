"use client";

import { useEffect, useRef, useState } from "react";
import { fetchVehiclePositions } from "../services/vehicleApi";
import type { VehiclePosition, VehicleMode } from "../types/vehicle.types";

const POLL_INTERVAL_MS = parseInt(
  process.env.NEXT_PUBLIC_VEHICLE_POLL_INTERVAL_MS || "5000",
  10
);

export function useVehiclePositions(
  enabled: boolean,
  modeFilter: VehicleMode[] | null = null,
  tripIds: string[] | null = null,
  routeIds: string[] | null = null
) {
  const [vehicles, setVehicles] = useState<VehiclePosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const cachedVehiclesRef = useRef<VehiclePosition[]>([]);
  const cachedFiltersRef = useRef<{ tripIds: string[] | null; routeIds: string[] | null }>({
    tripIds: null,
    routeIds: null
  });

  // Unified enablement logic: auto-enable when filters present OR manual enable
  // WEB EVIDENCE: React 2024 patterns (Robin Wieruch) - merge conditional logic into hook
  const hasFilters = (tripIds !== null && tripIds.length > 0) ||
                     (routeIds !== null && routeIds.length > 0);
  const shouldFetch = enabled || hasFilters;

  // Store shouldFetch in ref to avoid dependency issues
  const shouldFetchRef = useRef(shouldFetch);
  useEffect(() => {
    shouldFetchRef.current = shouldFetch;
  }, [shouldFetch]);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        // Only show loading on initial fetch (empty cache)
        if (cachedVehiclesRef.current.length === 0) {
          setLoading(true);
        }
        const data = await fetchVehiclePositions(
          modeFilter || undefined,
          tripIds || undefined,
          routeIds || undefined
        );
        if (mounted) {
          cachedVehiclesRef.current = data;
          cachedFiltersRef.current = { tripIds, routeIds };
          // Update vehicles state if currently should fetch (enabled OR filters present)
          if (shouldFetchRef.current) {
            setVehicles(data);
          }
          setError(null);
        }
      } catch (err) {
        console.error("Failed to fetch vehicle positions:", err);
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // Start polling immediately on mount
    fetchData();
    intervalRef.current = setInterval(fetchData, POLL_INTERVAL_MS);

    // Cleanup
    return () => {
      mounted = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [modeFilter, tripIds, routeIds]);

  // Update visible vehicles when shouldFetch changes (enabled OR filters present)
  useEffect(() => {
    if (shouldFetch) {
      // Only use cache if filters match - prevents flash of unfiltered vehicles
      const filtersMatch =
        JSON.stringify(cachedFiltersRef.current.tripIds) === JSON.stringify(tripIds) &&
        JSON.stringify(cachedFiltersRef.current.routeIds) === JSON.stringify(routeIds);

      if (filtersMatch && cachedVehiclesRef.current.length > 0) {
        setVehicles(cachedVehiclesRef.current);
      } else {
        // Filters changed - wait for fresh fetch, don't show stale data
        setVehicles([]);
      }
    } else {
      // Clear vehicles when neither enabled nor filters present
      setVehicles([]);
    }
  }, [shouldFetch, tripIds, routeIds]);

  return { vehicles, loading, error };
}

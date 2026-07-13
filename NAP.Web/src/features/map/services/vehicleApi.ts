import type { VehiclePosition, TripGeometry, StopTimeInfo } from "../types/vehicle.types";
import { basePath } from "@/shared/utils";

/**
 * Fetch all vehicle positions
 * @param modes Optional array of modes to filter (e.g., ["BUS", "TRAM"])
 * @param tripIds Optional array of trip IDs to filter (e.g., ["BG:1234:trip1", "BG:5678:trip2"])
 * @param routeIds Optional array of route IDs to filter (e.g., ["BG:1234", "BG:5678"]) - used as fallback if tripIds empty
 */
export async function fetchVehiclePositions(
  modes?: string[],
  tripIds?: string[],
  routeIds?: string[]
): Promise<VehiclePosition[]> {
  // Stage 1: Exact tripId match
  if (tripIds && tripIds.length > 0) {
    const url = new URL(`${basePath}/api/vehicles`, window.location.origin);
    if (modes && modes.length > 0) {
      url.searchParams.set("modes", modes.join(","));
    }
    url.searchParams.set("tripIds", tripIds.join(","));

    const response = await fetch(url.toString());
    if (!response.ok) {
      let errorMessage = `Failed to fetch vehicles (${response.status})`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        // Response body is empty or not valid JSON
        errorMessage = `${errorMessage}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // If found vehicles, return immediately
    if (data.vehicles.length > 0) {
      return data.vehicles;
    }

    // Stage 2: No vehicles - try blockId lookup
    const blockIds: string[] = [];
    for (const tripId of tripIds) {
      try {
        const tripGeometry = await fetchTripGeometry(tripId);
        if (tripGeometry.blockId) {
          blockIds.push(tripGeometry.blockId);
        }
      } catch (error) {
        console.warn('[vehicleApi] Failed to fetch blockId for trip:', tripId);
      }
    }

    if (blockIds.length > 0) {
      const blockUrl = new URL(`${basePath}/api/vehicles`, window.location.origin);
      if (modes && modes.length > 0) {
        blockUrl.searchParams.set("modes", modes.join(","));
      }
      blockUrl.searchParams.set("blockIds", Array.from(new Set(blockIds)).join(","));

      const blockResponse = await fetch(blockUrl.toString());
      if (!blockResponse.ok) {
        let errorMessage = `Failed to fetch vehicles by block (${blockResponse.status})`;
        try {
          const errorData = await blockResponse.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `${errorMessage}: ${blockResponse.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const blockData = await blockResponse.json();
      return blockData.vehicles;
    }

    return [];
  }

  // No tripIds - use routeIds if provided
  const url = new URL(`${basePath}/api/vehicles`, window.location.origin);
  if (modes && modes.length > 0) {
    url.searchParams.set("modes", modes.join(","));
  }
  if (routeIds && routeIds.length > 0) {
    url.searchParams.set("routeIds", routeIds.join(","));
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    let errorMessage = `Failed to fetch vehicles (${response.status})`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      errorMessage = `${errorMessage}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return data.vehicles;
}

/**
 * Fetch trip geometry (polyline) for vehicle's trip
 */
export async function fetchTripGeometry(tripId: string): Promise<TripGeometry> {
  const url = new URL(`${basePath}/api/trips/${encodeURIComponent(tripId)}/geometry`, window.location.origin);

  const locale = window.location.pathname.split("/")[1];
  if (locale === "en" || locale === "bg") {
    url.searchParams.set("locale", locale);
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    let errorMessage = `Failed to fetch trip geometry (${response.status})`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      errorMessage = `${errorMessage}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

/**
 * Fetch remaining stop times for vehicle's trip
 */
export async function fetchTripStopTimes(tripId: string): Promise<StopTimeInfo[]> {
  const url = new URL(`${basePath}/api/trips/${encodeURIComponent(tripId)}/stoptimes`, window.location.origin);

  const locale = window.location.pathname.split("/")[1];
  if (locale === "en" || locale === "bg") {
    url.searchParams.set("locale", locale);
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    let errorMessage = `Failed to fetch trip stoptimes (${response.status})`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      errorMessage = `${errorMessage}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }
  const data = await response.json();
  return data.remainingStops;
}

/**
 * Filter vehicles by bounding box (client-side performance optimization)
 */
export function filterVehiclesByBounds(
  vehicles: VehiclePosition[],
  bounds: { minLat: number; maxLat: number; minLon: number; maxLon: number }
): VehiclePosition[] {
  return vehicles.filter(
    (v) =>
      v.position.latitude >= bounds.minLat &&
      v.position.latitude <= bounds.maxLat &&
      v.position.longitude >= bounds.minLon &&
      v.position.longitude <= bounds.maxLon
  );
}

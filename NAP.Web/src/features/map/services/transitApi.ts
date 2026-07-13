import type {
  BBox,
  Stop,
  StopWithRoutes,
  StopArrivalsResponse,
} from "../types/transit.types";
import { basePath } from "@/shared/utils";

/**
 * Fetch all stops within a bounding box
 * @param bounds Bounding box coordinates
 * @returns Array of stops within the bounds
 */
export async function fetchStopsInBounds(bounds: BBox): Promise<Stop[]> {
  const { minLat, minLon, maxLat, maxLon } = bounds;

  const url = new URL(`${basePath}/api/transit/stops`, window.location.origin);
  url.searchParams.set("minLat", minLat.toString());
  url.searchParams.set("minLon", minLon.toString());
  url.searchParams.set("maxLat", maxLat.toString());
  url.searchParams.set("maxLon", maxLon.toString());

  const locale = window.location.pathname.split("/")[1];
  if (locale === "en" || locale === "bg") {
    url.searchParams.set("locale", locale);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch stops");
  }

  return response.json();
}

/**
 * Fetch details for a specific stop including routes
 * @param stopId GTFS stop ID
 * @returns Stop details with routes
 */
export async function fetchStopDetails(
  stopId: string
): Promise<StopWithRoutes> {
  const url = new URL(`${basePath}/api/transit/stops/${encodeURIComponent(stopId)}`, window.location.origin);

  const locale = window.location.pathname.split("/")[1];
  if (locale === "en" || locale === "bg") {
    url.searchParams.set("locale", locale);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch stop details");
  }

  return response.json();
}

/**
 * Fetch combined details for multiple stops (co-located stops)
 * @param stopIds Array of GTFS stop IDs
 * @returns Combined stop details with merged routes
 */
export async function fetchCombinedStopDetails(
  stopIds: string[]
): Promise<StopWithRoutes> {
  const detailsPromises = stopIds.map(id => fetchStopDetails(id));
  const allDetails = await Promise.all(detailsPromises);

  // Use first stop as base
  const combined: StopWithRoutes = {
    ...allDetails[0],
    routes: []
  };

  // Merge all routes from all stops, removing duplicates by gtfsId
  const routeMap = new Map();
  allDetails.forEach(details => {
    details.routes.forEach(route => {
      if (!routeMap.has(route.gtfsId)) {
        routeMap.set(route.gtfsId, route);
      }
    });
  });

  combined.routes = Array.from(routeMap.values());

  return combined;
}

/**
 * Fetch arrival times for a specific stop
 * @param stopId GTFS stop ID
 * @param numberOfDepartures Number of departures to fetch (default: 20)
 * @param routeId Optional route ID to filter arrivals for specific route
 * @returns Stop arrivals grouped by route pattern
 */
export async function fetchStopArrivals(
  stopId: string,
  numberOfDepartures: number = 20,
  routeId?: string
): Promise<StopArrivalsResponse> {
  const url = new URL(
    `${basePath}/api/transit/stops/${encodeURIComponent(stopId)}/arrivals`,
    window.location.origin
  );
  url.searchParams.set("numberOfDepartures", numberOfDepartures.toString());

  if (routeId) {
    url.searchParams.set("routeId", routeId);
  }

  const locale = window.location.pathname.split("/")[1];
  if (locale === "en" || locale === "bg") {
    url.searchParams.set("locale", locale);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch arrivals");
  }

  const data = await response.json();

  return {
    stop: data,
  };
}

/**
 * Fetch combined arrivals for multiple co-located stops
 * @param stopIds Array of GTFS stop IDs
 * @param numberOfDepartures Number of departures per stop
 * @param routeId Optional route ID filter
 * @returns Combined arrivals from all stops
 */
export async function fetchCombinedStopArrivals(
  stopIds: string[],
  numberOfDepartures: number = 20,
  routeId?: string
): Promise<StopArrivalsResponse> {
  const arrivalsPromises = stopIds.map(id =>
    fetchStopArrivals(id, numberOfDepartures, routeId)
  );
  const allArrivals = await Promise.all(arrivalsPromises);

  // Use first stop as base
  const combined: StopArrivalsResponse = {
    stop: {
      ...allArrivals[0].stop,
      stoptimesForPatterns: []
    }
  };

  // Merge all stoptimes patterns from all stops
  const patternMap = new Map();
  allArrivals.forEach(arrival => {
    arrival.stop.stoptimesForPatterns.forEach(pattern => {
      const key = pattern.pattern.route.gtfsId + pattern.pattern.headsign;
      if (!patternMap.has(key)) {
        patternMap.set(key, pattern);
      } else {
        // Merge stoptimes if pattern already exists
        const existing = patternMap.get(key);
        existing.stoptimes.push(...pattern.stoptimes);
      }
    });
  });

  combined.stop.stoptimesForPatterns = Array.from(patternMap.values());

  // Sort stoptimes within each pattern
  combined.stop.stoptimesForPatterns.forEach(pattern => {
    pattern.stoptimes.sort((a, b) =>
      (a.serviceDay + a.realtimeDeparture) - (b.serviceDay + b.realtimeDeparture)
    );
  });

  return combined;
}

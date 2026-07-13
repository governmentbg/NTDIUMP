/**
 * Transit stop and arrival types for OpenTripPlanner v2 GraphQL API
 */

export interface Stop {
  gtfsId: string;
  name: string;
  lat: number;
  lon: number;
  code: string | null;
  routes?: StopRoute[];
}

export interface StopWithRoutes extends Stop {
  routes: StopRoute[];
}

export interface StopRoute {
  gtfsId: string;
  shortName: string;
  longName: string;
  mode: string;
  color?: string | null;
}

export interface StopTime {
  scheduledDeparture: number; // seconds since midnight
  realtimeDeparture: number; // seconds since midnight (with real-time updates)
  departureDelay: number; // seconds (positive = late, negative = early)
  realtimeState: "SCHEDULED" | "UPDATED" | "CANCELED";
  headsign: string | null;
  serviceDay: number; // Unix timestamp of service day start (midnight)
  trip: {
    gtfsId: string; // GTFS trip ID for matching with vehicle positions
  };
}

export interface StopPattern {
  pattern: {
    route: StopRoute;
    headsign: string | null;
  };
  stoptimes: StopTime[];
}

export interface StopArrivalsResponse {
  stop: {
    gtfsId: string;
    name: string;
    stoptimesForPatterns: StopPattern[];
  };
}

export interface BBox {
  minLat: number;
  minLon: number;
  maxLat: number;
  maxLon: number;
}

export interface StopGroup {
  location: { lat: number; lon: number };
  stops: Stop[];
}

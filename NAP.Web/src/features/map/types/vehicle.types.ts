/**
 * Vehicle position and trip types for real-time transit visualization
 * Data sourced from OpenTripPlanner v2 GraphQL API
 */

export type VehicleMode = "BUS" | "TRAM" | "SUBWAY" | "RAIL" | "TROLLEYBUS" | "FERRY" | "OTHER";

export interface VehiclePosition {
  vehicleId: string; // Feed-scoped ID (format: FeedId:VehicleId)
  label: string | null; // Human-readable label (vehicle number)
  position: {
    latitude: number;
    longitude: number;
    speed: number | null; // meters/second
    heading: number | null; // degrees (0-359, 0=north, 90=east)
  };
  lastUpdate: number; // Unix timestamp (seconds)
  tripId: string; // GTFS trip ID
  routeId: string; // GTFS route ID
  routeShortName: string; // Route number/name for display (e.g. "309", "6")
  mode: VehicleMode;
  patternCode: string; // Pattern code for this vehicle
}

export interface TripGeometry {
  tripId: string;
  blockId: string | null;
  routeId: string;
  geometry: string; // Polyline-encoded
  decodedPath: [number, number][]; // [lon, lat] pairs for ArcGIS
  route: {
    gtfsId: string;
    shortName: string;
    longName: string;
    mode: string;
  };
}

export interface VehicleWithTrip extends VehiclePosition {
  tripGeometry: TripGeometry | null;
}

export interface StopTimeInfo {
  stopId: string;
  stopName: string;
  stopLat: number;
  stopLon: number;
  scheduledArrival: number; // Seconds since midnight
  realtimeArrival: number; // Seconds since midnight (with real-time updates)
  arrivalDelay: number; // Seconds (positive = late)
  realtime: boolean; // True if realtime data available
  realtimeState: "SCHEDULED" | "UPDATED" | "CANCELED" | "MODIFIED"; // Realtime data state
  serviceDay: number; // Unix timestamp of service day start (midnight)
  headsign: string | null;
}

/**
 * Animation state for smooth vehicle position interpolation
 * Stored in refs to avoid React re-renders during 60fps animation loop
 */
export interface AnimationState {
  vehicleId: string;
  startPos: { lat: number; lon: number };
  endPos: { lat: number; lon: number };
  startTime: number; // performance.now() timestamp
  duration: number; // Animation duration in milliseconds
}

/**
 * References to vehicle graphics on map layers
 * Enables O(1) lookups for differential updates without removeAll()
 */
export interface VehicleGraphicRefs {
  marker: any; // ArcGIS Graphic for vehicle marker (marker-round-arrow.svg with rotation)
  label: any; // ArcGIS Graphic for vehicle label (empty at low zoom, rectangular label below marker at high zoom)
  layerType: 'regular' | 'route' | 'selected'; // Which layer set the graphics belong to
}

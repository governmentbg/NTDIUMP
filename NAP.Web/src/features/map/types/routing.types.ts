export interface Coordinates {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface Place {
  name: string | null;
  lat: number;
  lon: number;
}

export interface Route {
  gtfsId: string | null;
  shortName: string | null;
  longName: string | null;
}

export interface LegGeometry {
  points: string;
}

export interface Trip {
  gtfsId: string;
}

export interface Leg {
  mode: string;
  startTime: number;
  endTime: number;
  distance: number;
  duration: number;
  from: Place;
  to: Place;
  route: Route | null;
  trip: Trip | null;
  legGeometry: LegGeometry | null;
}

export interface Itinerary {
  startTime: number;
  endTime: number;
  duration: number;
  walkDistance: number;
  legs: Leg[];
}

export interface Plan {
  itineraries: Itinerary[];
}

export interface PlanResponse {
  plan: Plan;
}

export interface PlanVariables {
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
}

export enum TransportMode {
  WALK = "WALK",
  BUS = "BUS",
  TRAM = "TRAM",
  SUBWAY = "SUBWAY",
  RAIL = "RAIL",
}

export type TimeSelectionMode = 'now' | 'depart' | 'arrive';

export interface RouteTimeOptions {
  mode: TimeSelectionMode;
  date?: Date;
  time?: string; // HH:mm format
}

// Main page
export { MapPage } from "./MapPage";

// Components
export { MapContainer } from "./components/MapContainer";
export { RouteVisualizer } from "./components/RouteVisualizer";
export { AddressSearchInput } from "./components/AddressSearchInput";
export { LocationPicker } from "./components/LocationPicker";
export { StopsLayer } from "./components/StopsLayer";
export { ArrivalTimesList } from "./components/ArrivalTimesList";
export { LineScheduleView } from "./components/LineScheduleView";
export { VehiclesLayer } from "./components/VehiclesLayer";
export { TripPolygonLayer } from "./components/TripPolygonLayer";
export { VehicleStopsLayer } from "./components/VehicleStopsLayer";
export { LayerControls } from "./components/LayerControls";
export { EntityDetailsPanel } from "./components/EntityDetailsPanel";
export { UnifiedRouteControls } from "./components/UnifiedRouteControls";

// Contexts
export { RoutingProvider, useRoutingContext } from "./contexts/RoutingContext";
export type { MapClickMode } from "./contexts/RoutingContext";
export { LayerManagerProvider, useLayerManager } from "./contexts/LayerManagerContext";

// Hooks
export { useVehiclePositions } from "./hooks/useVehiclePositions";
export { useMapLayer } from "./hooks/useMapLayer";

// Services
export { planRoute } from "./services/routingApi";
export { searchAddress } from "./services/pelias";
export type { PeliasSearchResult } from "./services/pelias";
export {
  fetchStopsInBounds,
  fetchStopDetails,
  fetchStopArrivals,
} from "./services/transitApi";
export {
  fetchVehiclePositions,
  fetchTripGeometry,
  fetchTripStopTimes,
  filterVehiclesByBounds,
} from "./services/vehicleApi";

// Types
export type {
  Coordinates,
  Place,
  Route,
  LegGeometry,
  Leg,
  Itinerary,
  Plan,
  PlanResponse,
  PlanVariables,
  TimeSelectionMode,
  RouteTimeOptions,
} from "./types/routing.types";
export { TransportMode } from "./types/routing.types";
export type {
  Stop,
  StopWithRoutes,
  StopRoute,
  StopTime,
  StopPattern,
  StopArrivalsResponse,
  BBox,
} from "./types/transit.types";
export type {
  VehicleMode,
  VehiclePosition,
  TripGeometry,
  VehicleWithTrip,
  StopTimeInfo,
} from "./types/vehicle.types";

// Utils
export { decodePolyline } from "./utils/polylineDecoder";
export { getModeColor } from "./utils/routeGraphics";
export { getModeIcon, formatDuration, formatDistance, translatePlaceName, getModePrefix } from "./utils/formatting";

// Constants
export { getModeColorHex, getModeColorRGB, MODE_COLORS_HEX, MODE_COLORS_RGB } from "@/shared/constants/transportColors";
export { LAYER_Z_INDEX } from "./constants/layerZIndex";

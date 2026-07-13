/**
 * Z-Index constants for map layer ordering
 *
 * Layers render from bottom to top based on their z-index value.
 * Use semantic ranges (100s spacing) to prevent conflicts and allow
 * future layer insertions without renumbering.
 */

export const LAYER_Z_INDEX = {
  // Base map and background layers (0-99)
  BASEMAP: 0,

  // Route visualization layers (100-199)
  ROUTE_LINES: 100,
  ROUTE_GEOMETRIES: 120,
  TRIP_POLYLINE: 150,

  // Vehicle direction indicators (below markers) (180-199)
  VEHICLES_REGULAR_DIRECTION: 180,
  VEHICLES_ROUTE_MATCHED_DIRECTION: 185,
  VEHICLES_SELECTED_DIRECTION: 190,

  // Vehicle markers (200-249)
  VEHICLES_REGULAR: 200,
  VEHICLES_ROUTE_MATCHED: 210,

  // Stop and station markers (250-299)
  TRANSIT_STOPS: 250,
  VEHICLE_STOPS: 260,
  VEHICLE_STOPS_LABELS: 270,
  VEHICLE_STOPS_TIME_LABELS: 280,

  // Vehicle labels above stops (300-349)
  VEHICLES_REGULAR_LABELS: 300,
  VEHICLES_ROUTE_MATCHED_LABELS: 310,

  // Selected vehicle and labels (350-399)
  VEHICLES_SELECTED: 350,
  VEHICLES_SELECTED_LABELS: 360,

  // UI overlays and interactive elements (400+)
  UI_OVERLAYS: 400,
} as const;

export type LayerZIndex = typeof LAYER_Z_INDEX[keyof typeof LAYER_Z_INDEX];

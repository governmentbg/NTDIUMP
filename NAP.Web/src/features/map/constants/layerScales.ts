// ArcGIS layer scale thresholds for progressive detail reveal
// Scale represents map scale denominator (e.g., 50000 = 1:50,000)
// Smaller numbers = more zoomed in, larger numbers = more zoomed out

export const LAYER_SCALES = {
  TRANSIT_STOPS: {
    minScale: 150000,  // Visible at 1:150,000 and closer (zoom 13+)
    maxScale: 0       // No max limit (always visible when zoomed in)
  },
  VEHICLES: {
    minScale: 150000,  // Visible at 1:150,000 and closer (same as stops)
    maxScale: 0
  },
  VEHICLE_LABELS: {
    minScale: 50000,  // Route numbers visible only at high zoom (zoom 15+)
    maxScale: 0
  },
  TRIP_POLYLINE: {
    minScale: 150000,  // Trip route visible at zoom 13+
    maxScale: 0
  }
} as const;

export const VEHICLE_LABEL_CLASS = {
  symbol: {
    type: "text",
    color: "white",
    font: { size: 10, weight: "bold" },
    haloColor: "black",
    haloSize: 1
  },
  labelPlacement: "center-center",
  labelExpressionInfo: { expression: "$feature.routeNumber" },
  minScale: LAYER_SCALES.VEHICLE_LABELS.minScale
} as const;

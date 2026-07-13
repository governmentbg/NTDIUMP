/**
 * Transport mode colors for transit visualization
 * Consistent colors across vehicle markers, route polylines, and stop tooltips
 */

// Hex colors for vehicle icons and HTML tooltips
export const MODE_COLORS_HEX: Record<string, string> = {
  BUS: "#fa0202ff",
  TRAM: "#FF8C00",
  SUBWAY: "#8B4789",
  RAIL: "#00C853",
  TROLLEYBUS: "#1E90FF",
  FERRY: "#4df306ff",
  WALK: "#808080",
  OTHER: "#808080",
};

// RGB colors for ArcGIS graphics (extracted from hex)
export const MODE_COLORS_RGB: Record<string, [number, number, number]> = {
  BUS: [250, 2, 2],        // Red
  TRAM: [255, 140, 0],     // Dark Orange
  SUBWAY: [139, 71, 137],  // Purple
  RAIL: [0, 200, 83],      // Green
  TROLLEYBUS: [30, 144, 255], // Dodger Blue
  FERRY: [77, 243, 6],     // Bright Green
  WALK: [128, 128, 128],   // Gray
  OTHER: [128, 128, 128],  // Gray
};

/**
 * Get hex color for mode (for vehicle icons and HTML tooltips)
 */
export function getModeColorHex(mode: string): string {
  return MODE_COLORS_HEX[mode] || MODE_COLORS_HEX.OTHER;
}

/**
 * Get RGB color for mode (for ArcGIS polylines and graphics)
 */
export function getModeColorRGB(mode: string): [number, number, number] {
  return MODE_COLORS_RGB[mode] || MODE_COLORS_RGB.OTHER;
}

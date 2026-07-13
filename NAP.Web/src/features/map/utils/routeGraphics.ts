/**
 * Utility functions for creating ArcGIS graphics for route visualization
 */

import { getModeColorRGB } from "@/shared/constants/transportColors";

/**
 * Get color for transport mode
 * @param mode Transport mode (WALK, BUS, TRAM, SUBWAY, RAIL, etc.)
 * @returns RGB color array
 * @deprecated Use getModeColorRGB from constants instead
 */
export function getModeColor(mode: string): [number, number, number] {
  return getModeColorRGB(mode);
}

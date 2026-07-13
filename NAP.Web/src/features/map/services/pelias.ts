// Pelias Geocoding API Service (via BFF proxy)
// Documentation: https://github.com/pelias/documentation

import { withBasePath } from "@/shared/utils";

// Simplified result for UI consumption
export interface PeliasSearchResult {
  id: string;
  label: string;
  name: string;
  latitude: number;
  longitude: number;
  layer: string;
  source: string;
}

/**
 * Search for addresses using Pelias autocomplete endpoint (via BFF proxy)
 * @param text - Search query text
 * @param options - Optional parameters for filtering/focusing results
 */
export async function searchAddress(
  text: string,
  options?: {
    size?: number;
    focusLat?: number;
    focusLon?: number;
    boundaryCountry?: string;
    lang?: string;
  }
): Promise<PeliasSearchResult[]> {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const params = new URLSearchParams({
    text: text.trim(),
    size: (options?.size ?? 10).toString(),
  });

  // Add focus point if provided (boosts results near this location)
  if (options?.focusLat !== undefined && options?.focusLon !== undefined) {
    params.append("focus.point.lat", options.focusLat.toString());
    params.append("focus.point.lon", options.focusLon.toString());
  }

  // Add country boundary if provided
  if (options?.boundaryCountry) {
    params.append("boundary.country", options.boundaryCountry);
  }

  // Add language preference if provided
  if (options?.lang) {
    params.append("lang", options.lang);
  }

  const url = withBasePath(`/api/pelias/autocomplete?${params.toString()}`);

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Pelias BFF error: ${response.status} ${response.statusText}`
      );
    }

    const data: { results: PeliasSearchResult[] } = await response.json();

    return data.results;
  } catch (error) {
    console.error("Pelias search error:", error);
    throw error;
  }
}

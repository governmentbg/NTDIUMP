"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { withBasePath } from "@/shared/utils";

export interface RegionCoordinate {
  region: string;
  latitude: number;
  longitude: number;
}

interface PeliasSearchResult {
  id: string;
  label: string;
  name: string;
  latitude: number;
  longitude: number;
  layer: string;
  source: string;
}

/**
 * Geocode region names dynamically using Pelias search API
 */
async function geocodeRegion(
  regionName: string,
  locale: string
): Promise<RegionCoordinate | null> {
  try {
    const params = new URLSearchParams({
      text: `${regionName}, Bulgaria`,
      size: "1",
      "boundary.country": "BGR",
      lang: locale,
      excludeRegions: "false", // Allow region-level results for home map
    });

    const response = await fetch(withBasePath(`/api/pelias/search?${params.toString()}`));

    if (!response.ok) {
      console.error(`Failed to geocode region ${regionName}: ${response.statusText}`);
      return null;
    }

    const data: { results: PeliasSearchResult[] } = await response.json();

    if (data.results.length === 0) {
      console.warn(`No geocoding results found for region: ${regionName}`);
      return null;
    }

    const result = data.results[0];
    return {
      region: regionName,
      latitude: result.latitude,
      longitude: result.longitude,
    };
  } catch (error) {
    console.error(`Error geocoding region ${regionName}:`, error);
    return null;
  }
}

/**
 * Hook to geocode multiple regions using Pelias API
 * @param regions Array of region names to geocode
 * @returns Array of geocoded coordinates and loading state
 */
export function useRegionGeocoding(regions: string[]) {
  const locale = useLocale();
  const [coordinates, setCoordinates] = useState<RegionCoordinate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function geocodeAllRegions() {
      if (regions.length === 0) {
        setCoordinates([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Geocode all regions in parallel
        const geocodePromises = regions.map((region) => geocodeRegion(region, locale));
        const results = await Promise.all(geocodePromises);

        // Filter out failed geocoding attempts
        const validCoordinates = results.filter(
          (coord): coord is RegionCoordinate => coord !== null
        );

        setCoordinates(validCoordinates);

        if (validCoordinates.length === 0 && regions.length > 0) {
          setError("Failed to geocode any regions");
        }
      } catch (err) {
        console.error("Error geocoding regions:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setCoordinates([]);
      } finally {
        setLoading(false);
      }
    }

    geocodeAllRegions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regions.join(","), locale]); // Re-run when region list or locale changes

  return { coordinates, loading, error };
}

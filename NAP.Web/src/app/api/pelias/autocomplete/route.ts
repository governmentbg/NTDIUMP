import { NextRequest, NextResponse } from "next/server";
import { getPeliasBaseUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

// Pelias GeoJSON response types
interface PeliasFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  properties: {
    gid: string;
    name: string;
    label: string;
    layer: string;
    source: string;
  };
}

interface PeliasResponse {
  type: "FeatureCollection";
  features: PeliasFeature[];
}

export const GET = withLogging(async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const text = searchParams.get("text");

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ results: [] });
    }

    const params = new URLSearchParams({
      text: text.trim(),
      size: searchParams.get("size") || "10",
    });

    // Add language preference if provided (defaults to English)
    const lang = searchParams.get("lang") || "en";
    params.append("lang", lang);

    // Add focus point if provided
    const focusLat = searchParams.get("focus.point.lat");
    const focusLon = searchParams.get("focus.point.lon");
    if (focusLat && focusLon) {
      params.append("focus.point.lat", focusLat);
      params.append("focus.point.lon", focusLon);
    }

    // Add country boundary if provided
    const boundaryCountry = searchParams.get("boundary.country");
    if (boundaryCountry) {
      params.append("boundary.country", boundaryCountry);
    }

    const backendUrl = `${getPeliasBaseUrl()}/v1/autocomplete?${params.toString()}`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "BGNAP-Portal-BFF/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      logger.error(
        `Pelias API error: ${response.status} ${response.statusText}`
      );
      return NextResponse.json(
        { error: "Failed to fetch address suggestions", details: response.statusText },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const data: PeliasResponse = await response.json();

    // Transform to simplified format, filtering out region-level results
    const results = data.features
      .filter((feature) => feature.properties.layer !== "region")
      .map((feature) => ({
        id: feature.properties.gid,
        label: feature.properties.label,
        name: feature.properties.name,
        latitude: feature.geometry.coordinates[1], // GeoJSON is [lon, lat]
        longitude: feature.geometry.coordinates[0],
        layer: feature.properties.layer,
        source: feature.properties.source,
      }));

    return NextResponse.json({ results });
  } catch (error) {
    logger.error({ err: error }, "BFF Pelias proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

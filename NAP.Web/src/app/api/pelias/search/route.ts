import { NextRequest, NextResponse } from "next/server";
import { getPeliasBaseUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

export const dynamic = "force-dynamic";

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
    const peliasBaseUrl = getPeliasBaseUrl();
    const searchParams = request.nextUrl.searchParams;
    const text = searchParams.get("text");

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ results: [] });
    }

    const params = new URLSearchParams({
      text: text.trim(),
      size: searchParams.get("size") || "1",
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

    const backendUrl = `${peliasBaseUrl}/v1/search?${params.toString()}`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "BGNAP-Portal-BFF/1.0",
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      logger.error(
        `Pelias API error: ${response.status} ${response.statusText}`
      );
      return NextResponse.json(
        { error: "Failed to geocode location", details: response.statusText },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const data: PeliasResponse = await response.json();

    // Check if region filtering should be applied (default: true for routing compatibility)
    const excludeRegions = searchParams.get("excludeRegions") !== "false";

    // Transform to simplified format, optionally filtering out region-level results
    const results = data.features
      .filter((feature) => !excludeRegions || feature.properties.layer !== "region")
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
    logger.error({ err: error }, "BFF Pelias search proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

import { NextRequest, NextResponse } from "next/server";
import type { TranslatableString } from "@/shared/types";
import { getLocalizedString, logger, withLogging } from "@/shared/utils";
import { getCatalogApiUrl } from "@/shared/constants";

// Backend response type (with TranslatableString)
interface BackendStatistics {
  active_providers: number;
  api_calls_monthly: number;
  available_datasets: number;
  last_updated: string;
  regions: TranslatableString[];
  regions_covered: number;
}

// Frontend response type (with localized strings)
export interface Statistics {
  active_providers: number;
  api_calls_monthly: number;
  available_datasets: number;
  last_updated: string;
  regions: string[];
  regions_covered: number;
}

export const GET = withLogging(async function GET(request: NextRequest) {
  try {
    const catalogApiUrl = getCatalogApiUrl();

    // Extract locale from query parameter (client-side) or Accept-Language header (server-side)
    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") ||
                  request.headers.get("accept-language")?.split(",")[0]?.split("-")[0] ||
                  "en";

    const backendUrl = `${catalogApiUrl}/api/v1/statistics`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      logger.error(
        `Backend API error: ${response.status} ${response.statusText} - URL: ${backendUrl}`
      );

      return NextResponse.json(
        {
          error: "Failed to fetch statistics",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const backendData: BackendStatistics = await response.json();

    // Transform TranslatableString[] to string[] based on locale
    const transformedData: Statistics = {
      ...backendData,
      regions: backendData.regions.map((region) =>
        getLocalizedString(region, locale)
      ),
    };

    return NextResponse.json(transformedData);
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

import { NextRequest, NextResponse } from "next/server";
import type { TranslatableString } from "@/shared/types";
import { getLocalizedString, logger, withLogging } from "@/shared/utils";
import { getCatalogApiUrl } from "@/shared/constants";
import type { Dataset as FrontendDataset } from "@/features/catalog/types";

// Backend Operator type (with TranslatableString)
interface BackendOperator {
  id: string;
  code: string;
  name: TranslatableString;
  organization_type: string;
  region?: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Backend Dataset type (with TranslatableString)
interface BackendDataset {
  id: string;
  operator_id: string;
  name: TranslatableString;
  description: TranslatableString;
  regions: TranslatableString[];
  is_active: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  operator: BackendOperator;
}

export const GET = withLogging(async function GET(request: NextRequest) {
  try {
    const catalogApiUrl = getCatalogApiUrl();

    // Extract locale from query parameter (client-side) or Accept-Language header (server-side)
    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") ||
                  request.headers.get("accept-language")?.split(",")[0]?.split("-")[0] ||
                  "en";

    const backendUrl = `${catalogApiUrl}/api/v1/datasets`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      logger.error(
        `Backend API error: ${response.status} ${response.statusText} - URL: ${backendUrl}`
      );

      return NextResponse.json(
        {
          error: "Failed to fetch datasets",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const backendData: BackendDataset[] = await response.json();

    // Filter to only include active datasets
    const activeDatasets = backendData.filter((dataset) => dataset.is_active);

    // Transform TranslatableString to string based on locale
    const transformedData: FrontendDataset[] = activeDatasets.map((dataset) => ({
      ...dataset,
      name: getLocalizedString(dataset.name, locale),
      description: getLocalizedString(dataset.description, locale),
      regions: dataset.regions.map((region) => getLocalizedString(region, locale)),
      operator: {
        ...dataset.operator,
        name: getLocalizedString(dataset.operator.name, locale),
      },
    }));

    return NextResponse.json(transformedData);
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

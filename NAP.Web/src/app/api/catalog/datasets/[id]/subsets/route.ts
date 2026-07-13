import { NextRequest, NextResponse } from "next/server";
import type { TranslatableString } from "@/shared/types";
import { getLocalizedString, logger, withLogging } from "@/shared/utils";
import { getCatalogApiUrl } from "@/shared/constants";
import type { Subset as FrontendSubset, SubsetType, SubsetFormat } from "@/features/catalog/types";

type Params = Promise<{ id: string }>;

// Backend Operator type (with TranslatableString)
interface BackendOperator {
  id: string;
  code: string;
  name: TranslatableString;
  organization_type: string;
  region: string;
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

// Backend Subset type
interface BackendSubset {
  id: string;
  dataset_id: string;
  category: string;
  type: SubsetType;
  format: SubsetFormat;
  is_active: boolean;
  is_realtime: boolean;
  data_quality_statement?: string;
  created_at: string;
  dataset: BackendDataset;
}

export const GET = withLogging(async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params;
    const catalogApiUrl = getCatalogApiUrl();

    // Extract locale from query parameter (client-side) or Accept-Language header (server-side)
    const searchParams = request.nextUrl.searchParams;
    const locale = searchParams.get("locale") ||
                  request.headers.get("accept-language")?.split(",")[0]?.split("-")[0] ||
                  "en";

    const backendUrl = `${catalogApiUrl}/api/v1/subsets`;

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
          error: "Failed to fetch subsets",
          details: response.statusText,
        },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const allSubsets: BackendSubset[] = await response.json();

    // Filter to only include active subsets for the specified dataset
    const datasetSubsets = allSubsets.filter(
      (subset) => subset.dataset_id === id && subset.is_active
    );

    // Transform TranslatableString to string based on locale
    const transformedSubsets: FrontendSubset[] = datasetSubsets.map((subset) => ({
      ...subset,
      dataset: {
        ...subset.dataset,
        name: getLocalizedString(subset.dataset.name, locale),
        description: getLocalizedString(subset.dataset.description, locale),
        regions: subset.dataset.regions.map((region) => getLocalizedString(region, locale)),
        operator: {
          ...subset.dataset.operator,
          name: getLocalizedString(subset.dataset.operator.name, locale),
        },
      },
    }));

    return NextResponse.json(transformedSubsets);
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});

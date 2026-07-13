import { NextResponse } from "next/server";
import { getCatalogApiUrl } from "@/shared/constants";
import { logger, withLogging } from "@/shared/utils";

interface BackendSubset {
  id: string;
  dataset_id: string;
  category: string;
  type: string;
  format: string;
  is_active: boolean;
}

export const GET = withLogging(async function GET() {
  try {
    const catalogApiUrl = getCatalogApiUrl();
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
        { error: "Failed to fetch subsets", details: response.statusText },
        { status: response.status === 404 ? 404 : 500 }
      );
    }

    const allSubsets: BackendSubset[] = await response.json();

    // Group active subsets by dataset_id, returning only format+type
    const grouped: Record<string, { format: string; type: string }[]> = {};
    for (const subset of allSubsets) {
      if (!subset.is_active) continue;
      if (!grouped[subset.dataset_id]) {
        grouped[subset.dataset_id] = [];
      }
      grouped[subset.dataset_id].push({
        format: subset.format,
        type: subset.type,
      });
    }

    return NextResponse.json(grouped);
  } catch (error) {
    logger.error({ err: error }, "BFF proxy error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
